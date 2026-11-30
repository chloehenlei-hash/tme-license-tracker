require 'date'
require 'time'
require 'json'
require 'securerandom'

module TME
  HTTPError = Class.new(StandardError) do
    attr_reader :status
    def initialize(status, message)
      super(message)
      @status = status
    end
  end

  class Licenses
    IDENTITY = %w[company site type number authority channel start expiry target owner].freeze
    REQUIRED = %w[company site type number authority channel start expiry].freeze
    DEFAULTS = {
      'owner'=>'', 'progress'=>'ready', 'reviewReason'=>'', 'sourceTarget'=>'', 'candidateTarget'=>'',
      'followup'=>'', 'supplementDue'=>'', 'archive'=>nil, 'next'=>nil, 'history'=>[], 'activity'=>[]
    }.freeze
    TRANSITIONS = {
      'prepare'=>%w[ready rejected ended], 'submit'=>%w[ready preparing supplement],
      'supplement'=>%w[submitted], 'followup'=>%w[submitted supplement],
      'reject'=>%w[submitted supplement], 'end'=>%w[rejected],
      'new-period'=>%w[submitted], 'approve'=>%w[review], 'return'=>%w[review], 'roll'=>%w[renewed]
    }.freeze
    ADMIN_ACTIONS = %w[archive restore approve return end].freeze

    def initialize(database)
      @db = database
    end

    def self.today
      Time.now.getlocal('+08:00').strftime('%F')
    end

    def list(actor)
      @db.rows("SELECT document,version FROM licenses l WHERE #{Auth.guard(actor, alias_name: 'l')} ORDER BY l.rowid")
         .map { |row| unpack(row) }
    end

    def batches(actor)
      return [] unless actor['role'] == 'admin'
      @db.rows("SELECT document FROM import_batches WHERE #{Auth.guard(actor, admin: true)} ORDER BY id DESC")
         .map { |row| JSON.parse(row.fetch('document')) }
    end

    def create(actor, rows, batch: false, skipped: 0)
      authorize_admin!(actor)
      fail_validation('Choose between 1 and 500 licenses.') unless rows.is_a?(Array) && (1..500).cover?(rows.size)

      guard = Auth.guard(actor, admin: true)
      records = rows.map do |input|
        require_object(input)
        data = identity(input)
        issue = text(input, 'reviewReason', 800)
        issue = 'Renewal target is missing.' if issue.empty? && data['target'].empty?
        doc = DEFAULTS.merge(data).merge('id'=>SecureRandom.uuid,'reviewReason'=>issue)
        source_target = text(input, 'sourceTarget', 10)
        doc['sourceTarget'] = date?(source_target) ? source_target : ''
        doc['activity'] = [activity(actor, batch ? 'License imported' : 'License added')]
        doc
      end
      created = insert(records, guard: guard, batch: batch, skipped: skipped)
      unless batch || created.size == records.size
        raise HTTPError.new(409, 'This period already exists, or your access changed.')
      end
      created
    end

    def import_word(records)
      fail_validation('No prepared source records were found.') unless records.is_a?(Array) && (1..500).cover?(records.size)

      prepared = records.map do |source|
        require_object(source)
        data = identity(source, allow_missing_start: !source['archive'].nil?)
        id = text(source, 'id', 80, required: true)
        fail_validation('Invalid source record ID.') unless id.match?(/\Aword-\d+-\d+\z/)
        doc = DEFAULTS.merge(data)
        doc.merge!(source.slice('archive','source','sourceTarget','candidateTarget','reviewReason','progress'))
        doc.merge!('id'=>id, 'activity'=>[activity(nil, 'Imported from Word')])
      end
      insert(prepared)
    end

    def change(actor, id, version, action, data)
      guard = Auth.guard(actor, alias_name: 'l')
      row = @db.rows("SELECT document,version FROM licenses l WHERE id=#{q(id)} AND #{guard}").first
      raise HTTPError.new(404, 'License not found.') unless row
      raise HTTPError.new(409, 'This license was updated. Reload the register and try again.') unless version == row['version']

      authorize_admin!(actor) if ADMIN_ACTIONS.include?(action)
      require_object(data)
      original = unpack(row)
      original.delete('version')
      proposed = JSON.parse(JSON.generate(original))
      label, message = apply(proposed, action, data, actor)
      proposed['activity'].unshift(activity(actor, label, message, original, proposed))

      period_key = key(proposed)
      reserve = [period_key, proposed.dig('next', 'periodKey')].compact.uniq
      uniqueness = reserve.map { |value| unused_key(q(value), excluded: q(id)) }.join(' AND ')
      update = @db.rows(<<~SQL).first
        UPDATE licenses AS l
        SET document=#{q(JSON.generate(proposed))},period_key=#{q(period_key)},version=version+1
        WHERE id=#{q(id)} AND version=#{q(version)} AND #{guard}
        AND #{ADMIN_ACTIONS.include?(action) ? Auth.guard(actor, admin: true) : '1'}
        AND #{uniqueness}
        RETURNING document,version;
      SQL
      raise HTTPError.new(409, 'The license changed, the period already exists, or your access changed.') unless update

      unpack(update)
    end

    private

    def q(value)
      Database.quote(value)
    end

    def unpack(row)
      JSON.parse(row.fetch('document')).merge('version'=>row.fetch('version'))
    end

    def fail_validation(message)
      raise HTTPError.new(422, message)
    end

    def require_object(value)
      fail_validation('Invalid data.') unless value.is_a?(Hash)
    end

    def authorize_admin!(actor)
      raise HTTPError.new(403, 'This action requires an administrator.') unless actor['role'] == 'admin'
    end

    def text(data, key, max, required: false)
      value = data.fetch(key, '')
      fail_validation("Invalid #{key}.") unless value.is_a?(String) && value.valid_encoding?
      value = value.strip
      fail_validation("Invalid #{key}.") if value.length > max || value.include?("\0") || (required && value.empty?)
      value
    end

    def date?(value)
      return false unless value.is_a?(String) && value.match?(/\A[1-9]\d{3}-\d{2}-\d{2}\z/)

      Date.iso8601(value).iso8601 == value
    rescue ArgumentError
      false
    end

    def date(data, name, required: true)
      value = text(data, name, 10)
      fail_validation("Enter a valid #{name} date.") unless (!required && value.empty?) || date?(value)
      value
    end

    def identity(data, allow_missing_start: false)
      output = IDENTITY.each_with_object({}) do |name, fields|
        fields[name] = text(data, name, name == 'type' ? 250 : 160,
                            required: REQUIRED.include?(name) && !(name == 'start' && allow_missing_start))
      end
      periods!(output, allow_missing_start: allow_missing_start)
      output
    end

    def periods!(data, allow_missing_start: false, require_target: false)
      start = date(data, 'start', required: !allow_missing_start)
      expiry = date(data, 'expiry')
      target = date(data, 'target', required: require_target)
      fail_validation('Expiry must be on or after the start date.') if !start.empty? && start > expiry
      fail_validation('Renewal target must be on or before expiry.') if !target.empty? && target > expiry
    end

    def key(record)
      parts = %w[company site authority number].map do |name|
        record.fetch(name).downcase.gsub(/[^\p{L}\p{N}]/, '')
      end
      JSON.generate(parts + [record.fetch('start'), record.fetch('expiry')])
    end

    def unused_key(value, excluded:)
      <<~SQL
        NOT EXISTS (
          SELECT 1 FROM licenses prior WHERE prior.id <> #{excluded} AND (
            prior.period_key=#{value} OR json_extract(prior.document,'$.next.periodKey')=#{value} OR EXISTS (
              SELECT 1 FROM json_each(prior.document,'$.history') WHERE json_extract(value,'$.periodKey')=#{value}
            )
          )
        )
      SQL
    end

    def insert(records, guard: '1', batch: false, skipped: 0)
      values = records.map do |doc|
        '('+[doc.fetch('id'),doc.fetch('company'),doc.fetch('site'),key(doc),JSON.generate(doc)].map { |part| q(part) }.join(',')+')'
      end
      batch_sql = if batch
        fail_validation('Invalid skipped row count.') unless skipped.is_a?(Integer) && (0..500).cover?(skipped)
        <<~SQL
          INSERT INTO import_batches(document)
          SELECT json_object('date',#{q(self.class.today)},'added',
            count(*) FILTER (WHERE json_extract(document,'$.reviewReason')=''),'review',
            count(*) FILTER (WHERE json_extract(document,'$.reviewReason')<>''),'skipped',
            #{skipped + records.size}-count(*))
          FROM licenses WHERE id IN (#{records.map { |doc| q(doc.fetch('id')) }.join(',')})
          HAVING #{guard};
        SQL
      else
        ''
      end
      @db.rows(<<~SQL).map { |row| unpack(row) }
        BEGIN IMMEDIATE;
        WITH incoming(id,company,site,period_key,document) AS (VALUES #{values.join(',')})
        INSERT INTO licenses(id,company,site,period_key,document)
        SELECT id,company,site,period_key,document FROM incoming
        WHERE #{guard} AND #{unused_key('incoming.period_key', excluded: 'incoming.id')}
        ON CONFLICT DO NOTHING
        RETURNING document,version;
        #{batch_sql}
        COMMIT;
      SQL
    end

    def activity(actor, title, message = '', old = nil, current = nil)
      event = {'date'=>self.class.today,'at'=>Time.now.utc.iso8601,'title'=>title,'text'=>message}
      event['by'] = actor['email'] if actor
      if old && current
        fields = %w[type number authority channel start expiry target owner progress followup supplementDue reviewReason archive next]
        event['changes'] = fields.each_with_object({}) do |field, changes|
          changes[field] = [old[field],current[field]] if old[field] != current[field]
        end
      end
      event
    end

    def current_period(doc)
      doc['progress'] == 'renewed' && doc.dig('next','start').to_s <= self.class.today && doc['next'] ? doc['next'] : doc
    end

    def apply(doc, action, data, actor)
      if doc['archive'] && action != 'restore'
        raise HTTPError.new(409, 'Restore this license before updating it.')
      end
      if TRANSITIONS.key?(action) && !TRANSITIONS.fetch(action).include?(doc['progress'])
        raise HTTPError.new(409, 'This action does not match the current renewal stage.')
      end

      case action
      when 'edit'
        edit(doc, data, actor)
      when 'verify-date'
        target = date(data, 'target')
        reason = text(data, 'reason', 2000, required: true)
        period = current_period(doc)
        fail_validation('Renewal target must be on or before expiry.') if target > period['expiry']
        period['target'] = target
        doc['reviewReason'] = ''
        ['Verified renewal target', "#{target} · #{reason}"]
      when 'prepare'
        doc.merge!('progress'=>'preparing','followup'=>'','supplementDue'=>'')
        ['Preparation started', '']
      when 'submit'
        submitted = date(data, 'submitted')
        followup = date(data, 'followup')
        fail_validation('Check the submission and follow-up dates.') if submitted > self.class.today || followup < submitted
        reference = text(data, 'reference', 800, required: true)
        doc.merge!('progress'=>'submitted','followup'=>followup,'supplementDue'=>'')
        ['Recorded submission', "#{submitted} · #{reference}"]
      when 'supplement'
        deadline = date(data, 'due')
        doc.merge!('progress'=>'supplement','followup'=>date(data, 'followup'),'supplementDue'=>deadline)
        ['Requested additional documents', "#{deadline} · #{text(data, 'reason', 2000, required: true)}"]
      when 'followup'
        doc['followup'] = date(data, 'followup')
        ['Set follow-up', doc['followup']]
      when 'reject'
        doc.merge!('progress'=>'rejected','followup'=>date(data, 'followup'),'supplementDue'=>'')
        ['Recorded rejection', text(data, 'reason', 2000, required: true)]
      when 'end'
        doc.merge!('progress'=>'ended','followup'=>'','supplementDue'=>'')
        ['Closed renewal', text(data, 'reason', 2000, required: true)]
      when 'new-period'
        new_period(doc, data)
      when 'approve'
        doc['history'].unshift(doc.slice('number','start','expiry','target').merge('periodKey'=>key(doc)))
        doc.merge!('progress'=>'renewed','followup'=>'','supplementDue'=>'','reviewReason'=>'')
        ['Approved new license', text(data, 'reason', 2000)]
      when 'return'
        doc.merge!('next'=>nil,'progress'=>'submitted','followup'=>date(data, 'followup'))
        ['Returned for correction', text(data, 'reason', 2000, required: true)]
      when 'roll'
        fail_validation('The new period is not effective yet.') unless doc['next'] && doc['next']['start'] <= self.class.today
        doc.merge!(doc['next'].slice('number','start','expiry','target')).merge!('next'=>nil,'progress'=>'ready','followup'=>'','supplementDue'=>'')
        ['Started next renewal', '']
      when 'archive'
        reason = text(data, 'reason', 2000, required: true)
        doc['archive'] = {'date'=>self.class.today,'reason'=>reason}
        ['Archived license', reason]
      when 'restore'
        fail_validation('This license is already active.') unless doc['archive']
        doc['archive'] = nil
        ['Restored license', '']
      else
        raise HTTPError.new(400, 'Unknown renewal action.')
      end
    end

    def edit(doc, data, actor)
      period = current_period(doc)
      original = doc.merge(period)
      fields = identity(data)
      if fields['company'] != doc['company'] || fields['site'] != doc['site']
        raise HTTPError.new(403, 'A license cannot be moved to a different company or site.')
      end
      if actor['role'] != 'admin' && %w[number authority start expiry].any? { |field| original[field] != fields[field] }
        raise HTTPError.new(403, 'Ask an administrator to edit the license number, authority or validity period.')
      end
      if !doc['reviewReason'].empty? && fields['target'] != period['target']
        fail_validation('Verify the renewal target before editing it.')
      end
      fields.each do |field, value|
        (%w[number start expiry target].include?(field) ? period : doc)[field] = value
      end
      doc['reviewReason'] = 'Renewal target is missing.' if fields['target'].empty? && doc['reviewReason'].empty?
      doc['next']['periodKey'] = key(doc.merge(doc['next'])) if doc['next']
      ['Updated license details', '']
    end

    def new_period(doc, data)
      fresh = %w[number start expiry target evidence overlap].each_with_object({}) do |field, fields|
        fields[field] = text(data, field, 2000, required: field != 'overlap')
      end
      periods!(fresh, require_target: true)
      fail_validation('New expiry must be later than the current expiry.') if fresh['expiry'] <= doc['expiry']
      if fresh['start'] <= doc['expiry'] && fresh['overlap'].empty?
        fail_validation('Explain the overlap before sending this license for approval.')
      end
      fresh['periodKey'] = key(doc.merge(fresh))
      doc.merge!('next'=>fresh,'progress'=>'review','followup'=>self.class.today)
      ['Recorded a new license', fresh['evidence']]
    end
  end
end
