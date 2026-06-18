resource "aws_instance" "telecom_server" {
  ami           = "ami-0f58b397bc5c1f2e8" # Amazon Linux 2023 (Mumbai)
  instance_type = "t2.micro"

  tags = {
    Name = "telecom-billing-server"
  }
}