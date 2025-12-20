// ==============================================================================
// EduBridge CI/CD Pipeline - Jenkinsfile
// ==============================================================================
// Integrated with: SonarQube, Nexus, Docker Registry
// Supports: Multi-branch pipeline, Blue Ocean, Declarative Pipeline
// ==============================================================================

@Library('shared-pipeline-library') _

pipeline {
    agent {
        label 'docker-agent'
    }

    options {
        buildDiscarder(logRotator(numToKeepStr: '10', artifactNumToKeepStr: '10'))
        disableConcurrentBuilds()
        timeout(time: 60, unit: 'MINUTES')
        timestamps()
    }

    parameters {
        choice(
            name: 'ENVIRONMENT',
            choices: ['development', 'staging', 'production'],
            description: 'Target deployment environment'
        )
        booleanParam(
            name: 'SKIP_TESTS',
            defaultValue: false,
            description: 'Skip running tests'
        )
        booleanParam(
            name: 'SKIP_SONAR',
            defaultValue: false,
            description: 'Skip SonarQube analysis'
        )
        booleanParam(
            name: 'DEPLOY',
            defaultValue: true,
            description: 'Deploy after successful build'
        )
    }

    environment {
        // Application
        APP_NAME = 'edubridge'
        APP_VERSION = sh(script: "echo ${env.BUILD_NUMBER}", returnStdout: true).trim()
        
        // Docker Registry (Nexus)
        DOCKER_REGISTRY = 'nexus.your-domain.com:8083'
        DOCKER_REGISTRY_CREDS = credentials('nexus-docker-credentials')
        
        // Nexus Repository
        NEXUS_URL = 'https://nexus.your-domain.com'
        NEXUS_REPO = 'edubridge-artifacts'
        NEXUS_CREDS = credentials('nexus-credentials')
        
        // SonarQube
        SONAR_HOST_URL = 'https://sonarqube.your-domain.com'
        SONAR_TOKEN = credentials('sonarqube-token')
        SONAR_PROJECT_KEY = 'edubridge'
        
        // Node.js & Python
        NODE_VERSION = '20'
        PYTHON_VERSION = '3.11'
        
        // Git
        GIT_BRANCH = "${env.GIT_BRANCH ?: 'main'}"
        GIT_COMMIT_SHORT = sh(script: "git rev-parse --short HEAD", returnStdout: true).trim()
        
        // Build
        DOCKER_BUILDKIT = '1'
        COMPOSE_DOCKER_CLI_BUILD = '1'
    }

    stages {
        // ====================================================================
        // Stage 1: Checkout
        // ====================================================================
        stage('Checkout') {
            steps {
                script {
                    echo "🔍 Checking out code from branch: ${GIT_BRANCH}"
                    checkout scm
                    
                    // Get commit info
                    env.GIT_COMMIT_MSG = sh(
                        script: 'git log -1 --pretty=%B',
                        returnStdout: true
                    ).trim()
                    
                    env.GIT_AUTHOR = sh(
                        script: 'git log -1 --pretty=%an',
                        returnStdout: true
                    ).trim()
                }
            }
        }

        // ====================================================================
        // Stage 2: Environment Setup
        // ====================================================================
        stage('Setup Environment') {
            parallel {
                stage('Setup Node.js') {
                    steps {
                        script {
                            echo "📦 Setting up Node.js ${NODE_VERSION}"
                            sh """
                                node --version
                                npm --version
                                npm install -g pnpm@9
                                pnpm --version
                            """
                        }
                    }
                }
                
                stage('Setup Python') {
                    steps {
                        script {
                            echo "🐍 Setting up Python ${PYTHON_VERSION}"
                            sh """
                                python3 --version
                                pip3 --version
                            """
                        }
                    }
                }
            }
        }

        // ====================================================================
        // Stage 3: Install Dependencies
        // ====================================================================
        stage('Install Dependencies') {
            parallel {
                stage('Frontend Dependencies') {
                    steps {
                        script {
                            echo "📥 Installing frontend dependencies"
                            sh """
                                pnpm install --frozen-lockfile
                            """
                        }
                    }
                }
                
                stage('Python Dependencies') {
                    steps {
                        script {
                            echo "📥 Installing Python dependencies"
                            sh """
                                cd pythonApi
                                pip3 install -r requirements.txt
                                pip3 install pylint pytest pytest-cov
                            """
                        }
                    }
                }
            }
        }

        // ====================================================================
        // Stage 4: Code Quality & Security Analysis
        // ====================================================================
        stage('Code Analysis') {
            parallel {
                stage('ESLint') {
                    steps {
                        script {
                            echo "🔍 Running ESLint"
                            sh """
                                pnpm lint --format json --output-file eslint-report.json || true
                            """
                        }
                    }
                }
                
                stage('TypeScript Check') {
                    steps {
                        script {
                            echo "📝 Running TypeScript compiler"
                            sh """
                                pnpm tsc --noEmit --skipLibCheck || true
                            """
                        }
                    }
                }
                
                stage('Pylint') {
                    steps {
                        script {
                            echo "🐍 Running Pylint"
                            sh """
                                cd pythonApi
                                pylint app/ --output-format=json > ../pylint-report.json || true
                            """
                        }
                    }
                }
            }
        }

        // ====================================================================
        // Stage 5: SonarQube Analysis
        // ====================================================================
        stage('SonarQube Analysis') {
            when {
                expression { params.SKIP_SONAR == false }
            }
            steps {
                script {
                    echo "📊 Running SonarQube analysis"
                    withSonarQubeEnv('SonarQube') {
                        sh """
                            sonar-scanner \
                                -Dsonar.projectKey=${SONAR_PROJECT_KEY} \
                                -Dsonar.projectName=EduBridge \
                                -Dsonar.projectVersion=${APP_VERSION} \
                                -Dsonar.sources=app,components,lib,pythonApi/app \
                                -Dsonar.tests=__tests__,pythonApi/tests \
                                -Dsonar.javascript.lcov.reportPaths=coverage/lcov.info \
                                -Dsonar.python.coverage.reportPaths=pythonApi/coverage.xml \
                                -Dsonar.eslint.reportPaths=eslint-report.json \
                                -Dsonar.python.pylint.reportPaths=pylint-report.json \
                                -Dsonar.host.url=${SONAR_HOST_URL} \
                                -Dsonar.login=${SONAR_TOKEN}
                        """
                    }
                }
            }
        }

        // ====================================================================
        // Stage 6: Quality Gate
        // ====================================================================
        stage('Quality Gate') {
            when {
                expression { params.SKIP_SONAR == false }
            }
            steps {
                script {
                    echo "🚦 Waiting for SonarQube Quality Gate"
                    timeout(time: 5, unit: 'MINUTES') {
                        def qg = waitForQualityGate()
                        if (qg.status != 'OK') {
                            error "Pipeline aborted due to quality gate failure: ${qg.status}"
                        }
                    }
                }
            }
        }

        // ====================================================================
        // Stage 7: Run Tests
        // ====================================================================
        stage('Run Tests') {
            when {
                expression { params.SKIP_TESTS == false }
            }
            parallel {
                stage('Frontend Tests') {
                    steps {
                        script {
                            echo "🧪 Running frontend tests"
                            sh """
                                pnpm test || true
                            """
                        }
                    }
                }
                
                stage('Python Tests') {
                    steps {
                        script {
                            echo "🧪 Running Python tests"
                            sh """
                                cd pythonApi
                                python -m pytest tests/ -v --cov=app --cov-report=xml --cov-report=html || true
                            """
                        }
                    }
                }
            }
        }

        // ====================================================================
        // Stage 8: Build Application
        // ====================================================================
        stage('Build Application') {
            parallel {
                stage('Build Frontend') {
                    steps {
                        script {
                            echo "🏗️ Building Next.js frontend"
                            withCredentials([
                                string(credentialsId: 'supabase-url', variable: 'NEXT_PUBLIC_SUPABASE_URL'),
                                string(credentialsId: 'supabase-anon-key', variable: 'NEXT_PUBLIC_SUPABASE_ANON_KEY'),
                                string(credentialsId: 'supabase-service-key', variable: 'SUPABASE_SERVICE_ROLE_KEY'),
                                string(credentialsId: 'jwt-secret', variable: 'JWT_SECRET')
                            ]) {
                                sh """
                                    cat > .env.local << EOF
NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}
SUPABASE_SERVICE_ROLE_KEY=${SUPABASE_SERVICE_ROLE_KEY}
JWT_SECRET=${JWT_SECRET}
EOF
                                    NODE_ENV=production pnpm build
                                """
                            }
                        }
                    }
                }
                
                stage('Prepare Python API') {
                    steps {
                        script {
                            echo "🐍 Preparing Python RAG API"
                            sh """
                                cd pythonApi
                                python3 -m compileall app/
                            """
                        }
                    }
                }
            }
        }

        // ====================================================================
        // Stage 9: Build Docker Images
        // ====================================================================
        stage('Build Docker Images') {
            steps {
                script {
                    echo "🐳 Building Docker images"
                    
                    // Login to Nexus Docker Registry
                    sh """
                        echo ${DOCKER_REGISTRY_CREDS_PSW} | docker login ${DOCKER_REGISTRY} -u ${DOCKER_REGISTRY_CREDS_USR} --password-stdin
                    """
                    
                    // Build frontend image
                    sh """
                        docker build \
                            --build-arg NODE_ENV=production \
                            --build-arg NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL} \
                            --build-arg NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY} \
                            -t ${DOCKER_REGISTRY}/${APP_NAME}-frontend:${GIT_COMMIT_SHORT} \
                            -t ${DOCKER_REGISTRY}/${APP_NAME}-frontend:${APP_VERSION} \
                            -t ${DOCKER_REGISTRY}/${APP_NAME}-frontend:latest \
                            -f Dockerfile .
                    """
                    
                    // Build RAG API image
                    sh """
                        docker build \
                            -t ${DOCKER_REGISTRY}/${APP_NAME}-rag-api:${GIT_COMMIT_SHORT} \
                            -t ${DOCKER_REGISTRY}/${APP_NAME}-rag-api:${APP_VERSION} \
                            -t ${DOCKER_REGISTRY}/${APP_NAME}-rag-api:latest \
                            -f pythonApi/Dockerfile pythonApi/
                    """
                }
            }
        }

        // ====================================================================
        // Stage 10: Security Scan (Trivy)
        // ====================================================================
        stage('Security Scan') {
            steps {
                script {
                    echo "🔒 Running security scan with Trivy"
                    sh """
                        trivy image --severity HIGH,CRITICAL \
                            ${DOCKER_REGISTRY}/${APP_NAME}-frontend:${GIT_COMMIT_SHORT} || true
                        
                        trivy image --severity HIGH,CRITICAL \
                            ${DOCKER_REGISTRY}/${APP_NAME}-rag-api:${GIT_COMMIT_SHORT} || true
                    """
                }
            }
        }

        // ====================================================================
        // Stage 11: Push to Nexus Registry
        // ====================================================================
        stage('Push to Registry') {
            steps {
                script {
                    echo "📤 Pushing images to Nexus Docker Registry"
                    sh """
                        docker push ${DOCKER_REGISTRY}/${APP_NAME}-frontend:${GIT_COMMIT_SHORT}
                        docker push ${DOCKER_REGISTRY}/${APP_NAME}-frontend:${APP_VERSION}
                        docker push ${DOCKER_REGISTRY}/${APP_NAME}-frontend:latest
                        
                        docker push ${DOCKER_REGISTRY}/${APP_NAME}-rag-api:${GIT_COMMIT_SHORT}
                        docker push ${DOCKER_REGISTRY}/${APP_NAME}-rag-api:${APP_VERSION}
                        docker push ${DOCKER_REGISTRY}/${APP_NAME}-rag-api:latest
                    """
                }
            }
        }

        // ====================================================================
        // Stage 12: Upload Artifacts to Nexus
        // ====================================================================
        stage('Upload Artifacts') {
            steps {
                script {
                    echo "📦 Uploading build artifacts to Nexus"
                    
                    // Create artifact archive
                    sh """
                        tar czf ${APP_NAME}-frontend-${APP_VERSION}.tar.gz .next/ public/ package.json
                        tar czf ${APP_NAME}-rag-api-${APP_VERSION}.tar.gz pythonApi/
                    """
                    
                    // Upload to Nexus using REST API
                    sh """
                        curl -v -u ${NEXUS_CREDS_USR}:${NEXUS_CREDS_PSW} \
                            --upload-file ${APP_NAME}-frontend-${APP_VERSION}.tar.gz \
                            ${NEXUS_URL}/repository/${NEXUS_REPO}/frontend/${APP_VERSION}/${APP_NAME}-frontend-${APP_VERSION}.tar.gz
                        
                        curl -v -u ${NEXUS_CREDS_USR}:${NEXUS_CREDS_PSW} \
                            --upload-file ${APP_NAME}-rag-api-${APP_VERSION}.tar.gz \
                            ${NEXUS_URL}/repository/${NEXUS_REPO}/rag-api/${APP_VERSION}/${APP_NAME}-rag-api-${APP_VERSION}.tar.gz
                    """
                }
            }
        }

        // ====================================================================
        // Stage 13: Deploy
        // ====================================================================
        stage('Deploy') {
            when {
                expression { params.DEPLOY == true }
            }
            steps {
                script {
                    echo "🚀 Deploying to ${params.ENVIRONMENT} environment"
                    
                    // Determine target server based on environment
                    def targetServer = ''
                    switch(params.ENVIRONMENT) {
                        case 'development':
                            targetServer = env.DEV_SERVER
                            break
                        case 'staging':
                            targetServer = env.STAGING_SERVER
                            break
                        case 'production':
                            targetServer = env.PROD_SERVER
                            break
                    }
                    
                    // Deploy using SSH
                    sshagent(credentials: ['ssh-deploy-key']) {
                        sh """
                            ssh -o StrictHostKeyChecking=no deploy@${targetServer} << 'ENDSSH'
                                cd /opt/edubridge/${params.ENVIRONMENT}
                                
                                # Login to Nexus registry
                                echo ${DOCKER_REGISTRY_CREDS_PSW} | docker login ${DOCKER_REGISTRY} -u ${DOCKER_REGISTRY_CREDS_USR} --password-stdin
                                
                                # Pull latest images
                                docker pull ${DOCKER_REGISTRY}/${APP_NAME}-frontend:${APP_VERSION}
                                docker pull ${DOCKER_REGISTRY}/${APP_NAME}-rag-api:${APP_VERSION}
                                
                                # Tag as backup
                                docker tag ${DOCKER_REGISTRY}/${APP_NAME}-frontend:latest ${DOCKER_REGISTRY}/${APP_NAME}-frontend:previous || true
                                docker tag ${DOCKER_REGISTRY}/${APP_NAME}-rag-api:latest ${DOCKER_REGISTRY}/${APP_NAME}-rag-api:previous || true
                                
                                # Update docker-compose to use new version
                                export IMAGE_TAG=${APP_VERSION}
                                docker-compose down
                                docker-compose up -d
                                
                                # Wait for services to start
                                sleep 30
                                
                                # Health check
                                curl -f http://localhost:3000/api/health || exit 1
                                curl -f http://localhost:8000/health || exit 1
                                
                                # Cleanup old images
                                docker image prune -f --filter "until=168h"
ENDSSH
                        """
                    }
                }
            }
        }

        // ====================================================================
        // Stage 14: Smoke Tests
        // ====================================================================
        stage('Smoke Tests') {
            when {
                expression { params.DEPLOY == true }
            }
            steps {
                script {
                    echo "✅ Running smoke tests"
                    
                    def baseUrl = ''
                    switch(params.ENVIRONMENT) {
                        case 'development':
                            baseUrl = 'https://dev.edubridge.com'
                            break
                        case 'staging':
                            baseUrl = 'https://staging.edubridge.com'
                            break
                        case 'production':
                            baseUrl = 'https://edubridge.com'
                            break
                    }
                    
                    sh """
                        # Test frontend health
                        curl -f ${baseUrl}/api/health
                        
                        # Test RAG API health
                        curl -f https://api.${params.ENVIRONMENT}.edubridge.com/health
                        
                        # Test basic functionality
                        curl -f ${baseUrl} -I
                    """
                }
            }
        }
    }

    post {
        always {
            script {
                echo "🧹 Cleaning up workspace"
                
                // Archive artifacts
                archiveArtifacts artifacts: '*.tar.gz', allowEmptyArchive: true
                archiveArtifacts artifacts: '*-report.json', allowEmptyArchive: true
                
                // Publish test results
                junit testResults: 'test-results/**/*.xml', allowEmptyResults: true
                
                // Publish coverage reports
                publishHTML([
                    reportDir: 'coverage',
                    reportFiles: 'index.html',
                    reportName: 'Frontend Coverage Report'
                ])
                
                publishHTML([
                    reportDir: 'pythonApi/htmlcov',
                    reportFiles: 'index.html',
                    reportName: 'Python Coverage Report'
                ])
                
                // Clean Docker images
                sh """
                    docker image prune -f
                    docker logout ${DOCKER_REGISTRY}
                """
            }
        }
        
        success {
            script {
                echo "✅ Pipeline completed successfully!"
                
                // Send success notification
                emailext(
                    subject: "✅ EduBridge Build #${BUILD_NUMBER} - SUCCESS",
                    body: """
                        Build: ${BUILD_NUMBER}
                        Branch: ${GIT_BRANCH}
                        Commit: ${GIT_COMMIT_SHORT}
                        Author: ${GIT_AUTHOR}
                        Environment: ${params.ENVIRONMENT}
                        
                        Status: SUCCESS ✅
                        
                        View details: ${BUILD_URL}
                    """,
                    to: '${DEFAULT_RECIPIENTS}',
                    attachLog: false
                )
            }
        }
        
        failure {
            script {
                echo "❌ Pipeline failed!"
                
                // Send failure notification
                emailext(
                    subject: "❌ EduBridge Build #${BUILD_NUMBER} - FAILED",
                    body: """
                        Build: ${BUILD_NUMBER}
                        Branch: ${GIT_BRANCH}
                        Commit: ${GIT_COMMIT_SHORT}
                        Author: ${GIT_AUTHOR}
                        
                        Status: FAILED ❌
                        
                        View logs: ${BUILD_URL}console
                    """,
                    to: '${DEFAULT_RECIPIENTS}',
                    attachLog: true
                )
            }
        }
        
        unstable {
            script {
                echo "⚠️ Pipeline is unstable"
            }
        }
    }
}
