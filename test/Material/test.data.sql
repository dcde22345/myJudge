-- Insert test data for Homework entity with is_homework set to false (for course/lecture materials)
INSERT INTO homework (homework_name, pdf, start_time, end_time, average, is_homework, public_test_case_file, hidden_test_case_file)
VALUES 
('Java基礎講義', NULL, '2023-09-01 00:00:00', '2023-12-31 23:59:59', 0.0, FALSE, NULL, NULL),
('Python入門', NULL, '2023-09-01 00:00:00', '2023-12-31 23:59:59', 0.0, FALSE, NULL, NULL),
('資料結構導論', NULL, '2023-09-01 00:00:00', '2023-12-31 23:59:59', 0.0, FALSE, NULL, NULL),
('演算法概述', NULL, '2023-09-01 00:00:00', '2023-12-31 23:59:59', 0.0, FALSE, NULL, NULL),
('資料庫系統', NULL, '2023-09-01 00:00:00', '2023-12-31 23:59:59', 0.0, FALSE, NULL, NULL);
