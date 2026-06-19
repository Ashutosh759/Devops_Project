pipeline {
    agent any
    
    environment {
        REGISTRY = "155288859778.dkr.ecr.us-east-1.amazonaws.com"
        APP_NAME = "supply-chain-network"
        CLUSTER_NAME = "global-ops-eks"
        AWS_REGION = "us-east-1"
    }
    
    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }
        
        stage('Lint & Unit Testing') {
            steps {
                dir('backend') {
                    sh 'npm install && npm run test'
                }
            }
        }
        
        stage('Build & Push Docker Images') {
            steps {
                script {
                    sh "aws ecr get-login-password --region ${AWS_REGION} | docker login --username AWS --password-stdin ${REGISTRY}"
                    
                    // Build and Push Backend
                    sh "docker build -t ${REGISTRY}/${APP_NAME}-backend:${BUILD_NUMBER} ./backend"
                    sh "docker push ${REGISTRY}/${APP_NAME}-backend:${BUILD_NUMBER}"
                    
                    // Build and Push Frontend
                    sh "docker build -t ${REGISTRY}/${APP_NAME}-frontend:${BUILD_NUMBER} ./frontend"
                    sh "docker push ${REGISTRY}/${APP_NAME}-frontend:${BUILD_NUMBER}"
                }
            }
        }
        
        stage('Deploy to Kubernetes') {
            steps {
                script {
                    sh "aws eks update-kubeconfig --region ${AWS_REGION} --name ${CLUSTER_NAME}"
                    
                    // Replace image tags with build number
                    sh "sed -i 's|IMAGE_TAG|${BUILD_NUMBER}|g' k8s/backend-deployment.yaml"
                    sh "sed -i 's|IMAGE_TAG|${BUILD_NUMBER}|g' k8s/frontend-deployment.yaml"
                    
                    // Apply Kubernetes manifests
                    sh "kubectl apply -f k8s/"
                }
            }
        }
        
        stage('Smoke Testing') {
            steps {
                script {
                    // Check rollout progress
                    sh "kubectl rollout status deployment/gsv-backend"
                    sh "kubectl rollout status deployment/gsv-frontend"
                }
            }
        }
    }
    
    post {
        failure {
            script {
                echo "Rollout failed! Reverting last deployment rollout."
                sh "kubectl rollout undo deployment/gsv-backend"
                sh "kubectl rollout undo deployment/gsv-frontend"
            }
        }
    }
}
