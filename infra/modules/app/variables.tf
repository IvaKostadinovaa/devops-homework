variable "namespace" {
  type = string
}

variable "replicas" {
  type = number
}

variable "db_password" {
  type      = string
  sensitive = true
}
