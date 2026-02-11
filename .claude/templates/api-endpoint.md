### {{category}} Endpoints

| Endpoint | Method | Auth | Description | Response |
|----------|--------|------|-------------|----------|
{{#endpoints}}
| `{{path}}` | {{method}} | {{#auth}}Yes{{/auth}}{{^auth}}No{{/auth}} | {{description}} | {{response}} |
{{/endpoints}}

**Credit Cost:** {{creditCost}}
**Rate Limit:** {{rateLimit}}
**Last Verified:** {{date}}
