use SmartHealthCare

use HealthCareDb 


select name from sys.tables

select * from Users
select * from Doctors
select * from Appointments
select * from Admins

delete from Doctors where id = 1;

delete from Doctors

INSERT INTO Doctors (Name, Specialist, Phone, Email, Password, IsDeleted, CreatedAt)
VALUES 
('Dr Sandeep Reddy', 'Cardiologist', '9102233445', 'sandeep.reddy@hospital.com', 'Sandeep9102233445', 0, GETDATE()),
('Dr Kavya Nair', 'Dermatologist', '9012233445', 'kavya.nair@hospital.com', 'Kavya9012233445', 0, GETDATE()),
('Dr Praveen Kumar', 'Orthopedic', '9124455667', 'praveen.kumar@hospital.com', 'Praveen9124455667', 0, GETDATE()),
('Dr Ayaan Verma', 'Neurologist', '9001122334', 'ayaan.verma@hospital.com', 'Ayaan9001122334', 0, GETDATE()),
('Dr Lakshmi Narayana', 'Pediatrician', '9113344556', 'lakshmi.narayana@hospital.com', 'Lakshmi9113344556', 0, GETDATE()),
('Dr Rithvik Rao', 'General Physician', '9023344556', 'rithvik.rao@hospital.com', 'Rithvik9023344556', 0, GETDATE()),
('Dr Sunitha Devi', 'Gynecologist', '9135566778', 'sunitha.devi@hospital.com', 'Sunitha9135566778', 0, GETDATE()),
('Dr Arnav Kapoor', 'ENT Specialist', '9045566778', 'arnav.kapoor@hospital.com', 'Arnav9045566778', 0, GETDATE()),
('Dr Ramesh Babu', 'Diabetologist', '9146677889', 'ramesh.babu@hospital.com', 'Ramesh9146677889', 0, GETDATE()),
('Dr Meera Iyer', 'Psychiatrist', '9034455667', 'meera.iyer@hospital.com', 'Meera9034455667', 0, GETDATE());
