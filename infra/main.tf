provider "kind" {}

resource "kind_cluster" "main" {
  name           = "homework-${var.env}"
  wait_for_ready = true

  kind_config {
    kind        = "Cluster"
    api_version = "kind.x-k8s.io/v1alpha4"

    #1 control-plane
    node {
      role = "control-plane"

      #needed for my docker with cgroup v1
      kubeadm_config_patches = [
        "kind: KubeletConfiguration\nfailCgroupV1: false\n"
      ]
    }

    #2 workers
    node {
      role = "worker"
    }

    node {
      role = "worker"
    }
  }
}

provider "kubernetes" {
  host                   = kind_cluster.main.endpoint
  client_certificate     = kind_cluster.main.client_certificate
  client_key             = kind_cluster.main.client_key
  cluster_ca_certificate = kind_cluster.main.cluster_ca_certificate
}

provider "helm" {
  kubernetes = {
    host                   = kind_cluster.main.endpoint
    client_certificate     = kind_cluster.main.client_certificate
    client_key             = kind_cluster.main.client_key
    cluster_ca_certificate = kind_cluster.main.cluster_ca_certificate
  }
}

#custom  module
module "app" {
  source      = "./modules/app"
  namespace   = "homework"
  replicas    = var.replicas
  db_password = var.db_password
}
