require 'json'
require 'minitest/autorun'
require 'net/http'
require 'tmpdir'
require 'time'
require_relative '../lib/database'
require_relative '../lib/auth'
require_relative '../lib/licenses'
require_relative '../lib/http'

class AccessTest < Minitest::Test
  FIXTURE_PASSWORD = 'example-only-test-password'.freeze
  FIELDS = {
    'company'=>'Example Food','site'=>'North','type'=>'Retail','number'=>'EX-001',
    'authority'=>'Example council','channel'=>'Counter','start'=>'2025-01-01',
    'expiry'=>'2028-01-01','target'=>'2027-11-01','owner'=>''
  }.freeze

  def setup
    @directory = Dir.mktmpdir
    @db = TME::Database.new(File.join(@directory, 'test.sqlite3'))
    hash = self.class.password_hash
    @db.run(<<~SQL)
      INSERT INTO users(id,email,display_name,password_hash,role) VALUES
        (1,'admin@example.test','Admin',#{q(hash)},'admin'),
        (2,'company@example.test','Company member',#{q(hash)},'member'),
        (3,'north@example.test','North member',#{q(hash)},'member'),
        (4,'none@example.test','Unassigned member',#{q(hash)},'member');
      INSERT INTO scopes VALUES (2,'Example Food',''),(3,'Example Food','North');
    SQL
    source = TME::Licenses.new(@db)
    source.import_word([
      FIELDS.merge('id'=>'word-1-2'),
      FIELDS.merge('id'=>'word-1-3','site'=>'South','number'=>'EX-002'),
      FIELDS.merge('id'=>'word-2-2','company'=>'Other Company','number'=>'EX-003')
    ])

    @server = WEBrick::HTTPServer.new(BindAddress:'127.0.0.1',Port:0,AccessLog:[],Logger:WEBrick::Log.new(File::NULL))
    @base = URI("http://127.0.0.1:#{@server.listeners.first.addr[1]}")
    app = TME::HTTP.new(@db,@base.to_s,File.expand_path('../app',__dir__))
    @server.mount_proc('/') { |req,res| app.handle(req,res) }
    @thread = Thread.new { @server.start }
  end

  def self.password_hash
    @password_hash ||= TME::Auth.hash_password(FIXTURE_PASSWORD)
  end

  def teardown
    @server&.shutdown
    @thread&.join
    FileUtils.remove_entry(@directory) if @directory
  end

  def test_register_is_available_only_after_sign_in_and_filters_every_scope
    index = request('GET','/')
    assert_equal '200', index.code
    assert_match(/<h1>Sign in<\/h1>/, index.body)
    assert_includes index['content-security-policy'], "script-src 'self'"
    assert_equal '401', request('GET','/api/licenses').code
    assert_equal '404', request('GET','/data/tracker.sqlite3', login('admin')).code

    assert_equal %w[word-1-2 word-1-3 word-2-2], ids(login('admin'))
    assert_equal %w[word-1-2 word-1-3], ids(login('company'))
    assert_equal %w[word-1-2], ids(login('north'))
    assert_empty ids(login('none'))
  end

  def test_member_may_update_a_scoped_record_and_cannot_write_outside_scope
    session = login('north')
    assert_equal '404', command(session,'word-1-3',1,'prepare').code
    assert_equal '404', command(session,'word-2-2',1,'prepare').code
    moved = FIELDS.merge('company'=>'Other Company')
    assert_equal '403', command(session,'word-1-2',1,'edit',moved).code
    assert_equal '403', command(session,'word-1-2',1,'archive',{'reason'=>'Example'}).code
    assert_equal '403', request('POST','/api/licenses',session,{'records'=>[FIELDS.merge('number'=>'EX-004')]}).code

    changed = command(session,'word-1-2',1,'edit',FIELDS.merge('owner'=>'North owner'))
    assert_equal '200', changed.code, changed.body
    record = JSON.parse(changed.body)
    assert_equal 2, record['version']
    assert_equal 'North owner', record['owner']
    assert_equal 'north@example.test', record['activity'].first['by']
    assert_equal ['', 'North owner'], record['activity'].first.dig('changes','owner')
    assert_equal '409', command(session,'word-1-2',1,'prepare').code

    @db.run("DELETE FROM scopes WHERE user_id=3;")
    assert_empty ids(session)
    assert_equal '404', command(session,'word-1-2',2,'prepare').code
  end

  def test_admin_can_approve_a_scoped_submission_and_keeps_history
    member = login('north')
    admin = login('admin')
    date = TME::Licenses.today
    submitted = command(member,'word-1-2',1,'submit',{'submitted'=>date,'followup'=>date,'reference'=>'Receipt'})
    assert_equal '200', submitted.code, submitted.body
    proposed = {
      'number'=>'EX-011','start'=>'2028-01-02','expiry'=>'2029-01-01','target'=>'2028-11-01','evidence'=>'Example certificate'
    }
    recorded = command(member,'word-1-2',2,'new-period',proposed)
    assert_equal '200', recorded.code, recorded.body
    assert_equal '403', command(member,'word-1-2',3,'approve').code
    approved = command(admin,'word-1-2',3,'approve')
    assert_equal '200', approved.code, approved.body
    record = JSON.parse(approved.body)
    assert_equal 'renewed', record['progress']
    assert_equal 'EX-001', record['history'].first['number']
    assert_equal 'EX-011', record['next']['number']
    assert_equal '409', command(admin,'word-1-2',3,'approve').code
  end

  def test_origin_logout_and_admin_batch
    admin = login('admin')
    assert_equal '403', request('POST','/api/logout',admin,{},'https://example.test').code
    assert_equal '200', request('GET','/api/session',admin).code
    sample = FIELDS.merge('number'=>'EX-004')
    imported = request('POST','/api/licenses',admin,{'records'=>[sample,sample],'batch'=>true})
    assert_equal '201', imported.code, imported.body
    parsed = JSON.parse(imported.body)
    assert_equal 1, parsed['licenses'].length
    assert_equal 1, parsed['batches'].first['skipped']
    assert_equal '200', request('POST','/api/logout',admin,{}).code
    assert_equal '401', request('GET','/api/licenses',admin).code
  end

  private

  def q(value)
    TME::Database.quote(value)
  end

  def login(handle)
    response = request('POST','/api/login',nil,{'email'=>"#{handle}@example.test",'password'=>FIXTURE_PASSWORD})
    assert_equal '200', response.code, response.body
    assert_includes response['set-cookie'], 'HttpOnly'
    assert_includes response['set-cookie'], 'SameSite=Strict'
    response['set-cookie'].split(';').first
  end

  def ids(cookie)
    JSON.parse(request('GET','/api/licenses',cookie).body)['licenses'].map { |record| record['id'] }
  end

  def command(session,id,version,action,data={})
    request('POST',"/api/licenses/#{id}",session,{'version'=>version,'action'=>action,'data'=>data})
  end

  def request(method,path,cookie=nil,data=nil,origin=@base.to_s)
    req = (method == 'GET' ? Net::HTTP::Get : Net::HTTP::Post).new(path)
    req['Cookie'] = cookie if cookie
    if data
      req['Content-Type'] = 'application/json'
      req['Origin'] = origin
      req.body = JSON.generate(data)
    end
    Net::HTTP.new(@base.host,@base.port,nil).request(req)
  end
end
