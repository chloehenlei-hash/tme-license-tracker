require 'digest'
require 'openssl'
require 'securerandom'
require 'thread'

module TME
  class Auth
    TTL = 8 * 60 * 60
    ITERATIONS = 600_000
    DUMMY_HASH = "pbkdf2_sha256$#{ITERATIONS}$#{'00' * 16}$#{'00' * 32}".freeze

    def self.hash_password(password, salt = SecureRandom.hex(16))
      hash = OpenSSL::PKCS5.pbkdf2_hmac(password, [salt].pack('H*'), ITERATIONS, 32, 'sha256')
      "pbkdf2_sha256$#{ITERATIONS}$#{salt}$#{hash.unpack1('H*')}"
    end

    def self.verify(password, stored)
      stored ||= DUMMY_HASH
      method, iterations, salt, digest = stored.split('$')
      return false unless method == 'pbkdf2_sha256' && iterations == ITERATIONS.to_s
      return false unless salt&.match?(/\A[a-f0-9]{32}\z/) && digest&.match?(/\A[a-f0-9]{64}\z/)

      calculated = hash_password(password, salt)
      stored.bytes.zip(calculated.bytes).reduce(0) { |difference, (left, right)| difference | (left ^ right) }.zero?
    end

    def self.digest(token)
      Digest::SHA256.hexdigest(token)
    end

    def initialize(database)
      @database = database
      @attempts = {}
      @mutex = Mutex.new
    end

    def login(email, password, address)
      email = email.strip.downcase
      raise HTTPError.new(429, 'Too many attempts. Try again in a few minutes.') unless attempt_allowed?(email, address)

      user = @database.rows("SELECT id,password_hash FROM users WHERE enabled=1 AND email=#{q(email)}").first
      unless self.class.verify(password, user && user['password_hash']) && user
        raise HTTPError.new(401, 'Email or password is incorrect.')
      end

      token = SecureRandom.hex(32)
      now = Time.now.to_i
      @database.run(<<~SQL)
        BEGIN IMMEDIATE;
        DELETE FROM sessions WHERE expires_at <= #{now};
        INSERT INTO sessions(digest,user_id,expires_at)
        SELECT #{q(self.class.digest(token))},id,#{now + TTL} FROM users
        WHERE id=#{q(user.fetch('id'))} AND enabled=1 AND password_hash=#{q(user.fetch('password_hash'))};
        COMMIT;
      SQL
      raise HTTPError.new(401, 'Sign in again.') unless session(token)

      token
    end

    def session(token)
      return nil unless token&.match?(/\A[a-f0-9]{64}\z/)

      digest = self.class.digest(token)
      @database.rows(<<~SQL).first
        SELECT u.id,u.email,u.display_name,u.role,s.digest
        FROM users u JOIN sessions s ON s.user_id=u.id
        WHERE u.enabled=1 AND s.digest=#{q(digest)} AND s.expires_at>#{Time.now.to_i}
      SQL
    end

    def logout(token)
      return unless token&.match?(/\A[a-f0-9]{64}\z/)

      @database.run("DELETE FROM sessions WHERE digest=#{q(self.class.digest(token))}")
    end

    def self.guard(actor, alias_name: nil, admin: false)
      valid_account = "u.id=#{q(actor.fetch('id'))} AND u.enabled=1 AND s.digest=#{q(actor.fetch('digest'))} AND s.expires_at>#{Time.now.to_i}"
      if admin
        valid_account += " AND u.role='admin'"
      elsif alias_name
        valid_account += " " + <<~SQL
          AND (u.role='admin' OR EXISTS (
            SELECT 1 FROM scopes a WHERE a.user_id=u.id AND a.company=#{alias_name}.company
            AND (a.site='' OR a.site=#{alias_name}.site)
          ))
        SQL
      end
      "EXISTS (SELECT 1 FROM users u JOIN sessions s ON s.user_id=u.id WHERE #{valid_account})"
    end

    def self.q(value)
      Database.quote(value)
    end

    private

    def q(value)
      Database.quote(value)
    end

    def attempt_allowed?(email, address)
      now = Process.clock_gettime(Process::CLOCK_MONOTONIC)
      @mutex.synchronize do
        @attempts.delete_if { |_, entry| now - entry.first >= 300 }
        keys = [["ip", address], ["account", self.class.digest(email)]]
        return false if @attempts.size > 10_000 || keys.any? do |key|
          @attempts.fetch(key, [now, 0]).last >= (key.first == 'ip' ? 35 : 12)
        end

        keys.each do |key|
          @attempts[key] ||= [now, 0]
          @attempts[key][1] += 1
        end
        true
      end
    end
  end
end
