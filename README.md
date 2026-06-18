# Telecom Billing & DevOps Deployment System

A modern, responsive web application for a **Telecom Billing System**, packaged and structured for containerized deployment, CI/CD automation, and cloud hosting using industry-standard DevOps tools.

---

## 🏗️ Architecture & Deployment Flow

```mermaid
graph TD
    Dev[Developer] -->|Push Code| GitHub[GitHub Repo]
    GitHub -->|Trigger Build| Jenkins[Jenkins CI Pipeline]
    Jenkins -->|Build Image| Docker[Docker Image: telecom-billing:v1]
    Docker -->|Deploy| K8s[Kubernetes Cluster]
    Docker -->|Deploy Option 2| AWS[AWS EC2 Instance via Terraform]

    subgraph "Infrastructure as Code (IaC)"
        TF[Terraform] -->|Provision EC2| AWS
    end

    subgraph "Kubernetes Orchestration"
        K8s -->|Deployment| K8sDeploy[ReplicaSet: 2 Replicas]
        K8s -->|Service| K8sSvc[NodePort Service]
    end
```

---

## 📁 Project Structure

```text
telecom-billing/
├── css/
│   └── style.css            # Stylesheets for the frontend pages
├── js/
│   ├── app.js               # Dashboard & global script logic
│   ├── billing.js           # Billing/Invoice generation and calculations
│   ├── customers.js         # Customer data management
│   ├── reports.js           # Reporting & charts data source logic
│   ├── settings.js          # App settings
│   └── storage.js           # Local storage helper for data persistence
├── terraform/
│   ├── main.tf              # AWS EC2 instance provisioning script
│   └── provider.tf          # AWS provider configuration (ap-south-1)
├── Dockerfile               # Containerization specification using Nginx
├── Jenkinsfile              # Jenkins declarative pipeline script (CI)
├── deployment.yaml          # Kubernetes deployment configuration (2 replicas)
├── service.yaml             # Kubernetes service configuration (NodePort)
├── index.html               # Application entry page (Dashboard)
├── billing.html             # Billing page UI
├── customers.html           # Customer dashboard UI
├── dashboard.html           # Detail metrics/dashboard UI
├── history.html             # Billing & payments history UI
├── invoice.html             # Invoice layout UI
├── reports.html             # Reports/Analytics page UI
└── settings.html            # Configuration settings UI
```

---

## ⚡ Core Application Features

The frontend is a fully responsive dashboard designed for telecom administrators to manage billing pipelines:

1. **Interactive Dashboard**: Real-time mock insights, usage summaries, active plans overview, and status metrics.
2. **Customer Management**: Add, view, modify, and search customer records and current plan associations.
3. **Billing Engine**: Generate custom invoices, view line-item breakdowns, and apply taxes/discounts dynamically.
4. **Analytics Reports**: Graphical representations (simulated) of revenue, data usage trends, and plan popularity.
5. **Settings Configuration**: Manage platform settings, currency choices, tax rates, and support email channels.

---

## 🛠️ DevOps & Infrastructure Setup

### 1. Docker Containerization
The application is containerized using a lightweight Nginx web server image to serve static content securely.

*   **Build the Docker image**:
    ```bash
    docker build -t telecom-billing:v1 .
    ```
*   **Run the container locally**:
    ```bash
    docker run -d -p 8080:81 --name telecom-billing telecom-billing:v1
    ```
    _The application is exposed on container port `81` inside the Dockerfile and mapped to host port `8080` here._

---

### 2. CI/CD Pipeline (Jenkins)
The `Jenkinsfile` defines an automated pipeline with the following stages:
1.  **Source Code Checkout**: Pulls the latest commits from the repository.
2.  **Build Docker Image**: Automatically runs `docker build` to compile the frontend container.
3.  **Verify Image**: Prints built images list to confirm success.

---

### 3. Kubernetes Orchestration
Scale and manage availability of the application in Kubernetes.
*   **Deployment (`deployment.yaml`)**: Runs `2` replicas of the `telecom-billing:v1` application for high availability.
*   **Service (`service.yaml`)**: Creates a `NodePort` service mapping port `80` to route traffic to the pods.

To deploy on your Kubernetes cluster:
```bash
kubectl apply -f deployment.yaml
kubectl apply -f service.yaml
```

To verify status:
```bash
kubectl get deployments
kubectl get pods
kubectl get svc telecom-billing-service
```

---

### 4. Infrastructure as Code (Terraform)
Automate the provisioning of cloud servers to host the billing system using AWS.

*   **Resources**: Provisions an AWS EC2 instance (`t2.micro`) named `telecom-billing-server` in the `ap-south-1` (Mumbai) region.
*   **Image**: Uses Amazon Linux 2023 (`ami-0f58b397bc5c1f2e8`).

To deploy the cloud infrastructure:
1.  Navigate to the Terraform folder:
    ```bash
    cd terraform
    ```
2.  Initialize Terraform:
    ```bash
    terraform init
    ```
3.  Preview the resource plan:
    ```bash
    terraform plan
    ```
4.  Apply changes to AWS:
    ```bash
    terraform apply
    ```

---

## ⚙️ Prerequisites

To run and manage this entire infrastructure, you will need:
-   **Docker Engine** (for containerizing the application)
-   **Jenkins Server** (with pipeline plugins and docker permissions configured)
-   **Kubernetes Cluster** (Minikube, EKS, or GKE)
-   **Terraform CLI**
-   **AWS CLI** (pre-configured with proper IAM credentials)
