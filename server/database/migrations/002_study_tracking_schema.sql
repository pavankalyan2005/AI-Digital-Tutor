-- ====================================================================
-- Real-Time Active Study Time Tracking Schema (MySQL 8.0+)
-- Standard storage unit: seconds (INT UNSIGNED / INT)
-- ====================================================================

CREATE TABLE IF NOT EXISTS study_sessions (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  activity_type VARCHAR(64) NOT NULL DEFAULT 'general',
  course_id VARCHAR(128) NULL,
  lesson_id VARCHAR(128) NULL,
  reference_id VARCHAR(255) NULL,
  client_session_key VARCHAR(64) NULL UNIQUE,
  started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_heartbeat_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ended_at DATETIME NULL,
  active_duration_seconds INT NOT NULL DEFAULT 0,
  last_heartbeat_seq INT NOT NULL DEFAULT 0,
  status ENUM('active', 'paused', 'ended', 'invalidated') NOT NULL DEFAULT 'active',
  activity_date DATE NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_study_sessions_user_date (user_id, activity_date, status),
  INDEX idx_study_sessions_user_status (user_id, status),
  CONSTRAINT fk_study_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS study_activity_logs (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  session_id INT NOT NULL,
  activity_type VARCHAR(64) NOT NULL DEFAULT 'general',
  activity_date DATE NOT NULL,
  duration_seconds INT NOT NULL DEFAULT 0,
  heartbeat_key VARCHAR(128) NULL UNIQUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_sal_user_date (user_id, activity_date),
  INDEX idx_sal_session (session_id),
  CONSTRAINT fk_sal_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_sal_session FOREIGN KEY (session_id) REFERENCES study_sessions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
