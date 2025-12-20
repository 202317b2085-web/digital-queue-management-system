-- Insert sample branches
INSERT INTO branches (id, name, address, capacity) VALUES (1, 'Main Branch', '123 Main St', 50);
INSERT INTO branches (id, name, address, capacity) VALUES (2, 'Downtown Branch', '456 Downtown Ave', 75);
COMMIT;

-- Insert sample services (matching frontend service codes)
INSERT INTO services (id, code, name, description) VALUES (1, 'DEPOSIT', 'Deposit', 'Deposit funds into account');
INSERT INTO services (id, code, name, description) VALUES (2, 'WITHDRAWAL', 'Withdrawal', 'Withdraw funds from account');
INSERT INTO services (id, code, name, description) VALUES (3, 'SAVINGS', 'Savings', 'Savings account service');
INSERT INTO services (id, code, name, description) VALUES (4, 'BALANCE', 'Balance Enquiry', 'Check account balance');
INSERT INTO services (id, code, name, description) VALUES (5, 'DOC', 'Document Processing', 'Process and validate documents');
INSERT INTO services (id, code, name, description) VALUES (6, 'APP', 'Application', 'Handle applications and submissions');
INSERT INTO services (id, code, name, description) VALUES (7, 'PAY', 'Payment', 'Process payments and transactions');
COMMIT;

-- Insert sample users (with BCrypt hashed password: "password123")
INSERT INTO users (id, username, password, fullname, email, role, branch_id) 
VALUES (1, 'john_doe', '$2a$10$slYQmyNdGzin7olVN3p5Be7DlH.PKZbv5H8KnzzVgXXbVxzy8qaFe', 'John Doe', 'john@example.com', 'CUSTOMER', 1);

INSERT INTO users (id, username, password, fullname, email, role, branch_id) 
VALUES (2, 'jane_smith', '$2a$10$slYQmyNdGzin7olVN3p5Be7DlH.PKZbv5H8KnzzVgXXbVxzy8qaFe', 'Jane Smith', 'jane@example.com', 'EMPLOYEE', 1);

INSERT INTO users (id, username, password, fullname, email, role, branch_id) 
VALUES (3, 'admin_user', '$2a$10$slYQmyNdGzin7olVN3p5Be7DlH.PKZbv5H8KnzzVgXXbVxzy8qaFe', 'Admin User', 'admin@example.com', 'ADMIN', 1);

COMMIT;

SELECT 'Data insertion complete' FROM dual;
EXIT;
