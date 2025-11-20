# Deployment Guide

## Deployment Options

This guide covers deploying the Real-time DEX Aggregator to various platforms.

## Option 1: Render (Recommended for Free Hosting)

Render provides free hosting with managed Redis.

### Steps:

1. **Create a GitHub Repository**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Sign up for Render**
   - Go to https://render.com
   - Sign up with GitHub

3. **Create Redis Instance**
   - Click "New +" → "Redis"
   - Name: `dex-aggregator-redis`
   - Plan: Free
   - Click "Create Redis"
   - Note the Internal Redis URL

4. **Create Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Name: `dex-aggregator`
   - Environment: Node
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Plan: Free

5. **Set Environment Variables**
   ```
   NODE_ENV=production
   PORT=3000
   REDIS_HOST=<from-redis-internal-url>
   REDIS_PORT=6379
   CACHE_TTL=30
   WS_UPDATE_INTERVAL=5000
   ```

6. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment to complete
   - Your app will be live at: `https://dex-aggregator.onrender.com`

### Using render.yaml (Automated)

The project includes a `render.yaml` file for automated deployment:

1. Push code to GitHub
2. In Render dashboard, click "New +" → "Blueprint"
3. Connect repository
4. Render will automatically create both services

## Option 2: Railway

Railway offers easy deployment with built-in Redis.

### Steps:

1. **Install Railway CLI**
   ```bash
   npm install -g @railway/cli
   ```

2. **Login and Initialize**
   ```bash
   railway login
   railway init
   ```

3. **Add Redis**
   ```bash
   railway add redis
   ```

4. **Deploy**
   ```bash
   railway up
   ```

5. **Set Environment Variables**
   ```bash
   railway variables set NODE_ENV=production
   railway variables set CACHE_TTL=30
   ```

6. **Get URL**
   ```bash
   railway domain
   ```

## Option 3: Heroku

### Steps:

1. **Install Heroku CLI**
   ```bash
   npm install -g heroku
   ```

2. **Login and Create App**
   ```bash
   heroku login
   heroku create dex-aggregator
   ```

3. **Add Redis**
   ```bash
   heroku addons:create heroku-redis:mini
   ```

4. **Set Environment Variables**
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set CACHE_TTL=30
   heroku config:set WS_UPDATE_INTERVAL=5000
   ```

5. **Deploy**
   ```bash
   git push heroku main
   ```

6. **Open App**
   ```bash
   heroku open
   ```

## Option 4: DigitalOcean App Platform

### Steps:

1. **Create App**
   - Go to https://cloud.digitalocean.com/apps
   - Click "Create App"
   - Connect GitHub repository

2. **Configure Service**
   - Type: Web Service
   - Build Command: `npm install && npm run build`
   - Run Command: `npm start`
   - HTTP Port: 3000

3. **Add Redis Database**
   - Click "Add Resource" → "Database"
   - Choose Redis
   - Plan: Basic (Free)

4. **Set Environment Variables**
   ```
   NODE_ENV=production
   REDIS_HOST=${redis.HOSTNAME}
   REDIS_PORT=${redis.PORT}
   REDIS_PASSWORD=${redis.PASSWORD}
   CACHE_TTL=30
   ```

5. **Deploy**
   - Click "Create Resources"

## Option 5: Docker on VPS

Deploy using Docker on any VPS (AWS EC2, DigitalOcean Droplet, etc.)

### Steps:

1. **SSH into VPS**
   ```bash
   ssh user@your-server-ip
   ```

2. **Install Docker**
   ```bash
   curl -fsSL https://get.docker.com -o get-docker.sh
   sh get-docker.sh
   ```

3. **Clone Repository**
   ```bash
   git clone <your-repo-url>
   cd backend-assignment2
   ```

4. **Create .env File**
   ```bash
   cp .env.example .env
   # Edit .env with production values
   ```

5. **Deploy with Docker Compose**
   ```bash
   docker-compose up -d
   ```

6. **Setup Nginx (Optional)**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

## Post-Deployment Checklist

- [ ] Verify API is accessible
- [ ] Test WebSocket connection
- [ ] Check health endpoint
- [ ] Verify Redis connection
- [ ] Test all API endpoints
- [ ] Monitor logs for errors
- [ ] Set up monitoring (optional)
- [ ] Configure custom domain (optional)
- [ ] Enable HTTPS (recommended)

## Monitoring and Logs

### Render
```bash
# View logs in dashboard or CLI
render logs
```

### Railway
```bash
railway logs
```

### Heroku
```bash
heroku logs --tail
```

### Docker
```bash
docker-compose logs -f
```

## Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| NODE_ENV | Yes | development | Environment mode |
| PORT | Yes | 3000 | Server port |
| REDIS_HOST | Yes | localhost | Redis hostname |
| REDIS_PORT | Yes | 6379 | Redis port |
| REDIS_PASSWORD | No | - | Redis password |
| CACHE_TTL | No | 30 | Cache TTL in seconds |
| WS_UPDATE_INTERVAL | No | 5000 | WebSocket update interval (ms) |
| DEXSCREENER_RATE_LIMIT | No | 300 | DexScreener rate limit |
| JUPITER_RATE_LIMIT | No | 600 | Jupiter rate limit |

## Scaling Considerations

### Horizontal Scaling

For multiple instances:
1. Use Redis for shared cache
2. Configure sticky sessions for WebSocket
3. Use a load balancer
4. Share rate limiter state via Redis

### Vertical Scaling

Increase resources if needed:
- Memory: 512MB minimum, 1GB recommended
- CPU: 1 core minimum
- Redis: 256MB minimum

## Troubleshooting Deployment

### Build Fails

- Check Node.js version (18+ required)
- Verify all dependencies in package.json
- Check build logs for specific errors

### Redis Connection Issues

- Verify REDIS_HOST and REDIS_PORT
- Check if Redis password is required
- Ensure Redis is in same region/network

### WebSocket Not Working

- Ensure WebSocket support is enabled
- Check for proxy/load balancer configuration
- Verify sticky sessions are enabled

### High Response Times

- Check Redis connection
- Verify cache is working
- Monitor API rate limits
- Consider increasing cache TTL

## Security Best Practices

1. **Environment Variables**
   - Never commit .env file
   - Use platform's secret management

2. **HTTPS**
   - Enable SSL/TLS
   - Use platform's automatic HTTPS

3. **Rate Limiting**
   - Already implemented per API
   - Consider adding per-client limits

4. **CORS**
   - Update CORS settings for production
   - Restrict to specific domains

5. **Monitoring**
   - Set up error tracking (Sentry)
   - Monitor API usage
   - Track performance metrics

## Cost Estimates

### Free Tier Options
- **Render**: Free (with limitations)
- **Railway**: $5 credit/month
- **Heroku**: Free Redis mini addon

### Paid Options
- **Render**: $7/month (Starter)
- **Railway**: $5/month + usage
- **Heroku**: $7/month + Redis
- **DigitalOcean**: $5/month (Droplet)

## Support

For deployment issues:
1. Check platform documentation
2. Review application logs
3. Verify environment variables
4. Test locally with production config
5. Open GitHub issue if needed
