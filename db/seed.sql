USE careerai;

INSERT IGNORE INTO skills (name) VALUES
('Python'), ('SQL'), ('Machine Learning'), ('Statistics'), ('Data Visualization'),
('JavaScript'), ('React'), ('Node.js'), ('Java'), ('Spring Boot'), ('Docker'),
('AWS'), ('Communication'), ('Problem Solving'), ('Project Management'),
('NLP'), ('Deep Learning'), ('Data Engineering'), ('Excel'), ('Business Analysis'),
('Networking'), ('Linux'), ('Security'), ('Risk Assessment'), ('Analytics'),
('Design Thinking'), ('Figma'), ('User Research'), ('Prototyping');

INSERT INTO careers (title, description, median_salary, demand_level) VALUES
('Data Scientist', 'Analyze data, build ML models, and generate insights.', 120000, 'High'),
('Data Analyst', 'Prepare reports, analyze trends, and support decisions.', 85000, 'High'),
('ML Engineer', 'Build and deploy machine learning systems.', 130000, 'High'),
('Full Stack Developer', 'Build frontend and backend web applications.', 110000, 'High'),
('Business Analyst', 'Bridge business needs with data and requirements.', 90000, 'Medium'),
('DevOps Engineer', 'Build CI/CD pipelines and manage infrastructure.', 120000, 'High'),
('Cybersecurity Analyst', 'Protect systems and respond to security threats.', 115000, 'High'),
('Product Manager', 'Define product vision and deliver value.', 125000, 'High'),
('UX Designer', 'Design user experiences and interfaces.', 105000, 'Medium');

-- Map skills to careers
INSERT INTO career_skills (career_id, skill_id, weight)
SELECT c.id, s.id, 1.0
FROM careers c
JOIN skills s ON s.name IN ('Python','SQL','Machine Learning','Statistics','Data Visualization')
WHERE c.title = 'Data Scientist';

INSERT INTO career_skills (career_id, skill_id, weight)
SELECT c.id, s.id, 1.0
FROM careers c
JOIN skills s ON s.name IN ('SQL','Statistics','Excel','Business Analysis','Data Visualization')
WHERE c.title = 'Data Analyst';

INSERT INTO career_skills (career_id, skill_id, weight)
SELECT c.id, s.id, 1.0
FROM careers c
JOIN skills s ON s.name IN ('Python','Machine Learning','Deep Learning','Docker','AWS')
WHERE c.title = 'ML Engineer';

INSERT INTO career_skills (career_id, skill_id, weight)
SELECT c.id, s.id, 1.0
FROM careers c
JOIN skills s ON s.name IN ('JavaScript','React','Node.js','SQL','Problem Solving')
WHERE c.title = 'Full Stack Developer';

INSERT INTO career_skills (career_id, skill_id, weight)
SELECT c.id, s.id, 1.0
FROM careers c
JOIN skills s ON s.name IN ('Excel','Communication','Business Analysis','Project Management')
WHERE c.title = 'Business Analyst';

INSERT INTO career_skills (career_id, skill_id, weight)
SELECT c.id, s.id, 1.0
FROM careers c
JOIN skills s ON s.name IN ('Docker','AWS','Python','Problem Solving')
WHERE c.title = 'DevOps Engineer';

INSERT INTO career_skills (career_id, skill_id, weight)
SELECT c.id, s.id, 1.0
FROM careers c
JOIN skills s ON s.name IN ('Networking','Linux','Security','Risk Assessment','Python')
WHERE c.title = 'Cybersecurity Analyst';

INSERT INTO career_skills (career_id, skill_id, weight)
SELECT c.id, s.id, 1.0
FROM careers c
JOIN skills s ON s.name IN ('Communication','Leadership','Project Management','Analytics')
WHERE c.title = 'Product Manager';

INSERT INTO career_skills (career_id, skill_id, weight)
SELECT c.id, s.id, 1.0
FROM careers c
JOIN skills s ON s.name IN ('Design Thinking','Figma','User Research','Prototyping')
WHERE c.title = 'UX Designer';

-- Job market trends (BLS Occupational Outlook Handbook, projections 2024–34; median pay May 2024)
INSERT INTO job_trends (role, soc_code, growth_percent, median_pay, projection_period, source, updated_at) VALUES
('Data Scientists', '15-2051', 34, 112590, '2024-2034', 'BLS OOH: Data Scientists', '2024-05-01'),
('Software Developers', '15-1252', 16, 133080, '2024-2034', 'BLS OOH: Software Developers, QA Analysts, and Testers', '2024-05-01'),
('Information Security Analysts', '15-1212', 29, 124910, '2024-2034', 'BLS OOH: Information Security Analysts', '2024-05-01'),
('Web Developers and Digital Designers', '15-1254', 7, 95380, '2024-2034', 'BLS OOH: Web Developers and Digital Designers', '2024-05-01');
