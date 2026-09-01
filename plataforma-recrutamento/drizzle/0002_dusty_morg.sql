ALTER TABLE `users` ADD `passwordHash` varchar(255);--> criptografia de senha
ALTER TABLE `users` ADD CONSTRAINT `users_email_unique` UNIQUE(`email`);