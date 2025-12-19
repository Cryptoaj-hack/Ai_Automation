# OAuth Integration Summary

This document outlines the OAuth integrations required for the Ad Agency SaaS platform.

## Overview

The platform integrates with multiple ad platforms using OAuth 2.0 for secure authorization and API access.

## Supported Platforms

### 1. Meta (Facebook/Instagram) Ads

**OAuth Flow**: Authorization Code Grant
**Scopes Required**:
- `ads_management` - Create and manage ads
- `ads_read` - Read ad data
- `business_management` - Manage business accounts

**Setup Steps**:
1. Create Meta App at https://developers.facebook.com
2. Add Meta Login product
3. Configure OAuth redirect URI: `https://your-domain.com/auth/meta/callback`
4. Submit for app review
5. Request advanced access for ads management

**Environment Variables**:
```
META_APP_ID=your_app_id
META_APP_SECRET=your_app_secret
META_API_VERSION=v18.0
```

### 2. Google Ads

**OAuth Flow**: Authorization Code Grant
**Scopes Required**:
- `https://www.googleapis.com/auth/adwords` - Full Google Ads access

**Setup Steps**:
1. Create project in Google Cloud Console
2. Enable Google Ads API
3. Create OAuth 2.0 credentials
4. Configure redirect URI: `https://your-domain.com/auth/google/callback`
5. Apply for developer token

**Environment Variables**:
```
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_DEVELOPER_TOKEN=your_developer_token
```

### 3. Microsoft Advertising (Bing Ads)

**OAuth Flow**: Authorization Code Grant
**Scopes Required**:
- `https://ads.microsoft.com/msads.manage` - Manage ads

**Setup Steps**:
1. Register app at https://apps.dev.microsoft.com
2. Configure redirect URI: `https://your-domain.com/auth/bing/callback`
3. Apply for developer token
4. Complete API access application

**Environment Variables**:
```
BING_CLIENT_ID=your_client_id
BING_CLIENT_SECRET=your_client_secret
BING_DEVELOPER_TOKEN=your_developer_token
```

## Implementation Details

### Token Storage

All OAuth tokens are stored encrypted in the database:

```sql
CREATE TABLE oauth_tokens (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  provider VARCHAR(50) NOT NULL,
  access_token TEXT NOT NULL,
  refresh_token TEXT,
  expires_at TIMESTAMP,
  scope TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Token Refresh

Tokens are automatically refreshed when they expire:

1. Check token expiration before API call
2. If expired, use refresh token to get new access token
3. Update token in database
4. Retry original API call

### Security Considerations

- All tokens encrypted at rest
- Tokens never logged or exposed in responses
- Token refresh handled automatically
- Failed auth triggers re-authorization flow
- Scopes follow principle of least privilege

## OAuth Flow Diagram

```
User → Frontend → API Gateway → Ads Service → Ad Platform
  ↓                                  ↓              ↓
  ←─────────── Auth URL ──────────────────────────────
  ↓
[User authorizes on ad platform]
  ↓
  ←────────── Callback with code ────────────────────
  ↓                                  ↓
  ↓────────── Exchange code ─────────→
  ↓                                  ↓
  ←────────── Access token ──────────
```

## Testing OAuth Integration

### Development

Use OAuth playground or test apps provided by each platform.

### Staging

Configure separate OAuth apps for staging environment.

### Production

Use production OAuth apps with proper redirect URIs.

## Rate Limits

- **Meta**: 200 calls per hour per user
- **Google**: 15,000 operations per day
- **Bing**: 5,000 calls per month

Implement rate limiting and queueing to handle limits gracefully.

## Error Handling

Common OAuth errors:

- `invalid_grant` - Token expired or revoked, require re-authorization
- `insufficient_scope` - Request additional scopes
- `rate_limit_exceeded` - Queue request for later
- `invalid_client` - Check credentials configuration

## Monitoring

Track OAuth metrics:

- Authorization success rate
- Token refresh rate
- Failed authorization attempts
- API call success/failure rates per platform
