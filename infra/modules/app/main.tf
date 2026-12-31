#namespace
resource "kubernetes_namespace_v1" "this" {
  metadata {
    name = var.namespace
  }
}

resource "kubernetes_secret_v1" "db" {
  metadata {
    name      = "app-secret"
    namespace = kubernetes_namespace_v1.this.metadata[0].name
  }

  data = {
    DB_PASSWORD = var.db_password
  }
}

#install the application
resource "helm_release" "this" {
  name      = "visit-counter"
  namespace = kubernetes_namespace_v1.this.metadata[0].name
  chart     = "${path.module}/chart"

  set = [
    { name = "replicas", value = var.replicas }
  ]

  depends_on = [kubernetes_secret_v1.db]
}
