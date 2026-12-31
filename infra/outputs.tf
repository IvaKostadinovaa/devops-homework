output "cluster_name" {
  value = kind_cluster.main.name
}

output "cluster_endpoint" {
  value = kind_cluster.main.endpoint
}

output "namespace" {
  value = module.app.namespace
}
