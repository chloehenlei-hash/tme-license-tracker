require 'fileutils'
require 'json'
require 'open3'

module TME
  class Database
    SCHEMA = <<~SQL.freeze
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        display_name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('admin', 'member')),
        enabled INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0, 1))
      );
      CREATE TABLE IF NOT EXISTS scopes (
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        company TEXT NOT NULL CHECK (company <> ''),
        site TEXT NOT NULL DEFAULT '',
        PRIMARY KEY (user_id, company, site)
      );
      CREATE TABLE IF NOT EXISTS sessions (
        digest TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        expires_at INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS sessions_expiration ON sessions(expires_at);
      CREATE TABLE IF NOT EXISTS licenses (
        id TEXT PRIMARY KEY,
        company TEXT NOT NULL CHECK (company <> ''),
        site TEXT NOT NULL CHECK (site <> ''),
        period_key TEXT NOT NULL UNIQUE,
        document TEXT NOT NULL CHECK (json_valid(document)),
        version INTEGER NOT NULL DEFAULT 1 CHECK (version > 0)
      );
      CREATE INDEX IF NOT EXISTS licenses_scope ON licenses(company, site);
      CREATE TABLE IF NOT EXISTS import_batches (
        id INTEGER PRIMARY KEY,
        document TEXT NOT NULL CHECK (json_valid(document))
      );
    SQL

    def initialize(path)
      @path = File.expand_path(path)
      directory = File.dirname(@path)
      FileUtils.mkdir_p(directory, mode: 0o700)
      unless (File.stat(directory).mode & 0o077).zero?
        raise "Data directory must be private (chmod 700 #{directory})"
      end
      File.open(@path, File::RDWR | File::CREAT, 0o600) {}
      File.chmod(0o600, @path)
      run(SCHEMA)
    end

    def self.quote(value)
      case value
      when nil then 'NULL'
      when Integer then value.to_s
      else "CAST(X'#{value.to_s.encode(Encoding::UTF_8).unpack1('H*')}' AS TEXT)"
      end
    end

    def rows(sql)
      output = run(sql)
      output.empty? ? [] : JSON.parse(output)
    end

    def run(sql)
      output, error, status = Open3.capture3(
        'sqlite3', '-batch', '-bail', '-json', '-cmd', '.timeout 5000',
        '-init', '/dev/null', @path, stdin_data: "PRAGMA foreign_keys=ON;\n#{sql};\n"
      )
      raise "SQLite: #{error.strip}" unless status.success?

      output.strip
    end
  end
end
