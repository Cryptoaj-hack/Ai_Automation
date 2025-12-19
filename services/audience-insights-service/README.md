# Audience Insights Service

Real-time audience exploration and intelligence engine for Version 2.0.

## Features

- **Real-Time Insights** - Live data from Meta, Google, Bing, LinkedIn
- **Dynamic Exploration** - Interactive audience combination discovery
- **AI Recommendations** - ML-powered audience suggestions
- **Opportunity Scoring** - 0-100 score for audience potential
- **Saturation Detection** - Frequency vs returns analysis
- **Trend Analysis** - Age, gender, interest, device, geography trends
- **Heatmap Visualization** - Visual opportunity mapping
- **Competitor Analysis** - Audience overlap detection
- **WebSocket Streaming** - Real-time updates to frontend

## API Endpoints

### Audience Exploration
- `GET /audience/explore` - Start exploration session
- `POST /audience/segments` - Create audience segment
- `GET /audience/segments/:id` - Get segment details
- `PUT /audience/segments/:id/refresh` - Refresh segment data

### Insights & Recommendations
- `GET /audience/recommendations` - Get AI recommendations
- `GET /audience/opportunities` - List opportunity scores
- `GET /audience/trends` - Get trend analysis
- `GET /audience/heatmap` - Generate heatmap data

### Performance
- `GET /audience/performance/:segmentId` - Segment performance
- `GET /audience/saturation/:segmentId` - Saturation analysis

### WebSocket Events
- `audience:update` - Real-time segment updates
- `audience:recommendation` - New recommendations
- `audience:trend` - Trend changes
- `audience:opportunity` - Opportunity score changes

## Environment Variables

```bash
PORT=3009
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password
META_API_TOKEN=your_meta_token
GOOGLE_ADS_TOKEN=your_google_token
BING_ADS_TOKEN=your_bing_token
LINKEDIN_ADS_TOKEN=your_linkedin_token
```

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm start
```

## Docker

```bash
docker build -t audience-insights-service .
docker run -p 3009:3000 audience-insights-service
```
