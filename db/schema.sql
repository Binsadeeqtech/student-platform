CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  institution VARCHAR(255),
  registration_number VARCHAR(100),
  consent_given_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE document_templates (
  id SERIAL PRIMARY KEY,
  institution VARCHAR(255) NOT NULL,
  faculty VARCHAR(255),
  department VARCHAR(255),
  document_type VARCHAR(50) NOT NULL,
  structure_json JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE projects (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  template_id INTEGER REFERENCES document_templates(id),
  course_name VARCHAR(255),
  level VARCHAR(50),
  question_text TEXT,
  number_of_pages INTEGER,
  status VARCHAR(50) DEFAULT 'draft',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE sections (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
  section_key VARCHAR(100) NOT NULL,
  student_content TEXT,
  ai_feedback_json JSONB,
  completed_at TIMESTAMP
);

CREATE TABLE formatted_outputs (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
  file_path VARCHAR(500),
  generated_at TIMESTAMP DEFAULT NOW()
);