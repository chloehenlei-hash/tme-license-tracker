require 'uri'
require 'webrick'

module TME
  class HTTP
    COOKIE = 'tme_session'.freeze
    MAX_BODY = 512 * 1024
    PUBLIC_FILES = {
      '/'=>['index.html','text/html; charset=utf-8'],
      '/app.css'=>['app.css','text/css; charset=utf-8'],
      '/app.js'=>['app.js','text/javascript; charset=utf-8']
    }.freeze

    def initialize(db, origin, app_dir)
      @auth = Auth.new(db)
      @licenses = Licenses.new(db)
      @origin = origin
      @secure = origin.start_with?('https://')
      @app_dir = app_dir
    end

    def handle(req, res)
      res['Cache-Control'] = 'no-store'
      res['Referrer-Policy'] = 'no-referrer'
      res['X-Content-Type-Options'] = 'nosniff'
      res['X-Frame-Options'] = 'DENY'
      res['Content-Security-Policy'] = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'"
      path = req.path
      if req.request_method == 'GET' && PUBLIC_FILES.key?(path)
        file, mime = PUBLIC_FILES.fetch(path)
        res['Content-Type'] = mime
        res.body = File.binread(File.join(@app_dir, file))
        return
      end
      if req.request_method == 'POST' && req['origin'] != @origin
        raise HTTPError.new(403, 'Open the register at its configured site address.')
      end

      token = req.cookies.find { |cookie| cookie.name == COOKIE }&.value
      method = req.request_method
      if method == 'POST' && path == '/api/login'
        data = json_body(req)
        email = data['email']
        password = data['password']
        unless email.is_a?(String) && email.bytesize <= 254 && password.is_a?(String) && password.bytesize <= 512
          raise HTTPError.new(400, 'Enter an email and password.')
        end
        new_token = @auth.login(email, password, req.peeraddr[3])
        @auth.logout(token)
        set_cookie(res, new_token, Auth::TTL)
        return json(res, 200, user_payload(@auth.session(new_token)))
      end
      if method == 'POST' && path == '/api/logout'
        @auth.logout(token)
        set_cookie(res, '', 0)
        return json(res, 200, {})
      end
      raise HTTPError.new(404, 'Page not found.') unless path.start_with?('/api/')

      actor = @auth.session(token)
      raise HTTPError.new(401, 'Sign in to open the register.') unless actor

      case [method, path]
      when ['GET','/api/session']
        json(res, 200, user_payload(actor))
      when ['GET','/api/licenses']
        json(res, 200, 'licenses'=>@licenses.list(actor),'batches'=>@licenses.batches(actor))
      when ['POST','/api/licenses']
        data = json_body(req)
        created = @licenses.create(actor, data['records'], batch: data['batch']==true, skipped: data.fetch('skipped',0))
        json(res, 201, 'licenses'=>created, 'batches'=>@licenses.batches(actor))
      else
        match = path.match(%r{\A/api/licenses/([a-zA-Z0-9_-]{1,80})\z})
        raise HTTPError.new(404, 'Page not found.') unless method == 'POST' && match

        command = json_body(req)
        result = @licenses.change(actor, match[1], command['version'], command['action'], command['data'])
        json(res, 200, result)
      end
    rescue HTTPError => error
      json(res, error.status, 'error'=>error.message)
    rescue JSON::ParserError
      json(res, 400, 'error'=>'Invalid JSON.')
    rescue StandardError => error
      warn "TME request failed: #{error.class} at #{error.backtrace&.first}"
      json(res, 500, 'error'=>'The register could not save or load this request.')
    end

    private

    def user_payload(actor)
      raise HTTPError.new(401, 'Sign in to open the register.') unless actor
      actor.slice('email','display_name','role')
    end

    def set_cookie(res, token, age)
      attributes = ["#{COOKIE}=#{token}", 'Path=/', 'HttpOnly', 'SameSite=Strict', "Max-Age=#{age}"]
      attributes << 'Secure' if @secure
      res['Set-Cookie'] = attributes.join('; ')
    end

    def json_body(req)
      length = req['content-length']
      if !length&.match?(/\A\d+\z/) || length.to_i > MAX_BODY || req['transfer-encoding']
        raise HTTPError.new(413, 'The request exceeds the allowed size.')
      end
      unless req['content-type'].to_s.split(';').first == 'application/json'
        raise HTTPError.new(415, 'Send application/json.')
      end
      data = JSON.parse(req.body.to_s, max_nesting: 20)
      raise HTTPError.new(400, 'Invalid JSON request.') unless data.is_a?(Hash)

      data
    end

    def json(res, status, payload)
      res.status = status
      res['Content-Type'] = 'application/json; charset=utf-8'
      res.body = JSON.generate(payload)
    end
  end
end
