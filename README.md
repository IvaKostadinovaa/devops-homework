# Visit Counter

## Project Description

A simple web application developed using Node.js, Express and
PostgreSQL. The application counts page visits and stores the
total number of visits in the database. It also displays the
application status, database connection status and current version.

## Homework 1 - Docker & Docker Compose

The application and database run in separate Docker containers
managed by Docker Compose.

### Running the Application

#### Prerequisites

Docker and Docker Compose must be installed.

#### 1. Configure environment variables

Create a `.env` file in the project root using `.env.example`
as a template and set the database credentials.

#### 2. Build and start the containers

```bash
docker compose up --build -d
```

#### 3. Check the container status

```bash
docker compose ps
```

#### 4. Open the application

Open [http://localhost:3000](http://localhost:3000) in your browser.

#### 5. Stop the application

```bash
docker compose down
```

### Docker Image Size

The size of the application image is checked using:

```bash
docker images visit-counter --format table
```

Output:

```text
REPOSITORY      TAG       IMAGE ID       CREATED          SIZE
visit-counter   1.0.0     ef00533d2b24   16 minutes ago   175MB
```

![Docker image size](assets/image-size.png)

The application image size is 175 MB, which is below
the required limit of 200 MB.

### Application Screenshot

![Visit Counter Application](assets/application.png)

### Data Persistence

The following recording shows that the visit count is kept after
`docker compose down` and `docker compose up -d`.

![Data persistence demo](assets/demo.gif)

Before the containers are removed the count is 14. After they are
started again the count is 15, because opening the page adds one visit.
The data is preserved because it is stored in the named volume `pgdata`.

### GitHub Container Registry (Bonus)

The application image is published in
[GitHub Container Registry](https://github.com/IvaKostadinovaa/devops-homework/pkgs/container/visit-counter)
with the version tag `1.0.0`:

```bash
docker pull ghcr.io/ivakostadinovaa/visit-counter:1.0.0
```

## Homework 2 - Kubernetes

The application from Homework 1 is deployed in a local
Kubernetes cluster. The application runs with three replicas
and PostgreSQL runs as a StatefulSet.

### Running the Application

#### Prerequisites

Docker, kind and kubectl must be installed.

#### 1. Create the cluster

```bash
kind create cluster --name homework
```

#### 2. Create the namespace

```bash
kubectl apply -f k8s/app-namespace.yaml
```

#### 3. Create the Secret with the database password

```bash
kubectl create secret generic app-secret --from-literal=DB_PASSWORD=YOUR_PASSWORD -n homework
```

The Secret is created with a command, so the password is not saved in Git.

#### 4. Apply the Kubernetes configuration files

```bash
kubectl apply -f k8s/
```

### Kubernetes Resources

Check the created resources:

```bash
kubectl get all -n homework
```

Output:

```text
NAME                                 READY   STATUS    RESTARTS   AGE
pod/db-0                             1/1     Running   0          28m
pod/visit-counter-86567d64c5-477bh   1/1     Running   0          36s
pod/visit-counter-86567d64c5-9w4mj   1/1     Running   0          3m2s
pod/visit-counter-86567d64c5-xhlp7   1/1     Running   0          2m55s

NAME                    TYPE        CLUSTER-IP     EXTERNAL-IP   PORT(S)    AGE
service/db              ClusterIP   None           <none>        5432/TCP   28m
service/visit-counter   ClusterIP   10.96.148.24   <none>        80/TCP     28m

NAME                            READY   UP-TO-DATE   AVAILABLE   AGE
deployment.apps/visit-counter   3/3     3            3           28m

NAME                                       DESIRED   CURRENT   READY   AGE
replicaset.apps/visit-counter-6cfc8cb4cd   0         0         0       3m38s
replicaset.apps/visit-counter-86567d64c5   3         3         3       28m

NAME                  READY   AGE
statefulset.apps/db   1/1     28m
```

![Kubernetes resources](assets/get-all.png)

### Application Access

The application is accessed using port-forward:

```bash
kubectl port-forward service/visit-counter 3000:80 -n homework
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

![Application in Kubernetes](assets/port-forward.png)

### Persistent Storage

Check the PersistentVolumeClaim:

```bash
kubectl get pvc -n homework
```

![PersistentVolumeClaim](assets/pvc.png)

The PVC is in Bound status and has 1Gi of storage.

### Rolling Update and Rollback

Update the application from version 1.0.0 to 1.0.1:

```bash
kubectl set image deployment/visit-counter visit-counter=ghcr.io/ivakostadinovaa/visit-counter:1.0.1 -n homework
kubectl rollout status deployment/visit-counter -n homework
```

Check the image version:

```bash
kubectl get deployment visit-counter -n homework -o wide
```

Return to the previous version:

```bash
kubectl rollout undo deployment/visit-counter -n homework
kubectl rollout status deployment/visit-counter -n homework
```

![Rolling update and rollback](assets/rolling-update.gif)

Check the rollout history:

```bash
kubectl rollout history deployment/visit-counter -n homework
```

Output:

```text
deployment.apps/visit-counter
REVISION  CHANGE-CAUSE
2         <none>
3         <none>
```

![Rollout history](assets/rollout-history.png)

Revision 2 is version 1.0.1. Revision 3 is version 1.0.0 after
the rollback, which replaced revision 1.

### Self-Healing

To test what happens when a Pod is deleted, I used
the following commands:

```bash
kubectl get pods -n homework
kubectl delete pod POD_NAME -n homework
kubectl get pods -n homework
```

![Deleted Pod is replaced](assets/delete-pod.png)

The Deployment is configured to have three replicas.
When I delete one Pod, the number of running Pods temporarily
decreases. The ReplicaSet detects that one Pod is missing and creates
a new one. The scheduler assigns the new Pod to a node.
After the container starts and passes the readiness probe,
it can receive traffic through the Service.
This way, Kubernetes automatically maintains three replicas.

### NetworkPolicy (Bonus)

The NetworkPolicy allows only the application Pods to access
the database on port 5432.

The default network plugin in kind did not apply the policy on
my computer, so I installed kube-router only for network policies:

```bash
kubectl apply -f https://raw.githubusercontent.com/cloudnativelabs/kube-router/v2.12.1/daemonset/kube-router-firewall-daemonset.yaml
```

To test the policy, I created a temporary Pod:

```bash
kubectl run test --image=postgres:16-alpine -n homework -- pg_isready -h db
kubectl logs test -n homework
```

Output:

```text
db:5432 - no response
```

Remove the test Pod:

```bash
kubectl delete pod test -n homework
```

![NetworkPolicy test](assets/network-policy.png)

The test Pod could not connect to the database, while
the application Pods remained ready.

## Homework 3 - Terraform

Terraform is used to create a local Kubernetes cluster with one
control-plane node and two worker nodes using the kind provider.

The Visit Counter application and PostgreSQL database are deployed
using a custom Terraform module (`infra/modules/app`) and a Helm chart.

### Environments

| Environment | File | Application replicas |
|---|---|---:|
| dev | `envs/dev.tfvars` | 1 |
| prod | `envs/prod.tfvars` | 3 |

The `env` variable can only be `dev` or `prod`.
The database password is not stored in Git. Terraform asks for it.

Both environments use the same local state, so destroy one
before creating the other.

### Creating the Infrastructure

#### Prerequisites

- Docker
- Terraform
- kubectl

#### 1. Initialize Terraform

```bash
cd infra
terraform init
```

#### 2. Format and validate the configuration

```bash
terraform fmt -recursive
terraform validate
```

#### 3. Preview and create the infrastructure

I started with 3 replicas to show the change later:

```bash
terraform plan -var-file="envs/dev.tfvars" -var="replicas=3"
terraform apply -var-file="envs/dev.tfvars" -var="replicas=3"
```

Enter the database password when prompted. Use the same password every time.

#### 4. Check the cluster

```bash
kubectl get nodes
```

![Cluster nodes](assets/terraform-nodes.png)

#### 5. Open the application

```bash
kubectl port-forward service/visit-counter 3000:80 -n homework
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Changing the Number of Replicas

I changed the number of replicas from 3 to 1,
the value in `dev.tfvars`. The rest stays the same.

```bash
terraform plan -var-file="envs/dev.tfvars"
```

Output:

```text
Terraform will perform the following actions:

  # module.app.helm_release.this will be updated in-place
  ~ resource "helm_release" "this" {
      ~ id                         = "visit-counter" -> (known after apply)
      ~ metadata                   = {
          + app_version    = (known after apply)
          ~ chart          = "visit-counter" -> (known after apply)
          ~ first_deployed = 1798731071 -> (known after apply)
          ~ last_deployed  = 1798731071 -> (known after apply)
          ~ name           = "visit-counter" -> (known after apply)
          ~ namespace      = "homework" -> (known after apply)
          + notes          = (known after apply)
          ~ revision       = 1 -> (known after apply)
          ~ values         = jsonencode(
                {
                  - replicas = 3
                }
            ) -> (known after apply)
          ~ version        = "1.0.0" -> (known after apply)
        } -> (known after apply)
        name                       = "visit-counter"
      ~ set                        = [
          ~ {
                name  = "replicas"
              ~ value = "3" -> "1"
                # (1 unchanged attribute hidden)
            },
        ]
        # (28 unchanged attributes hidden)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
```

![Terraform plan](assets/terraform-plan.png)

The number of replicas changes from 3 to 1.
No Terraform resources are created or destroyed.

Apply the change and check the Pods:

```bash
terraform apply -auto-approve -var-file="envs/dev.tfvars"
kubectl get pods -n homework
```

![Terraform apply](assets/terraform-apply.png)

One application Pod and the database Pod remain.

### Destroying the Infrastructure

```bash
terraform destroy -auto-approve -var-file="envs/dev.tfvars"
```

![Terraform destroy](assets/terraform-destroy.png)

### Terraform State

The state file keeps information about everything Terraform created.
It can also contain the database password and the cluster keys.
That is why I don't keep it in Git. It also changes after every
apply, so the copy in Git would quickly be out of date.

### GitHub Actions (Bonus)

A GitHub Actions workflow runs these checks on every pull request:

- `terraform fmt -check -recursive`
- `terraform validate`
- `terraform plan -input=false -var-file=envs/dev.tfvars`

The database password for the plan is stored in GitHub Secrets.

![GitHub Actions](assets/github-actions.png)
