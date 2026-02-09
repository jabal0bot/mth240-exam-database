# Arkived Documentation Index

> **Last Updated:** February 8, 2026  
> **Version:** 1.0  
> **Status:** Complete

---

## 🚀 Quick Navigation

### Getting Started
- **[README](./README.md)** - Project overview and introduction
- **[QUICK_START](./QUICK_START.md)** - Get up and running in 30 minutes

### Architecture & Design
- **[ARCHITECTURE](./ARCHITECTURE.md)** - System design and tech stack
- **[DATABASE](./DATABASE.md)** - Schema, queries, and data management

### API & Integration
- **[API_REFERENCE](./API_REFERENCE.md)** - Complete endpoint documentation
- **[AUTHENTICATION](./AUTHENTICATION.md)** - Auth flows and security
- **[CREDIT_SYSTEM](./CREDIT_SYSTEM.md)** - Credit mechanics and pricing

### Core Features
- **[ANALYSIS_ENGINE](./ANALYSIS_ENGINE.md)** - Exam analysis and CODEX briefings
- **[MIDTERM_GENERATOR](./MIDTERM_GENERATOR.md)** - Practice exam generation

### Development
- **[FRONTEND_GUIDE](./FRONTEND_GUIDE.md)** - React app structure and patterns
- **[DEPLOYMENT](./DEPLOYMENT.md)** - Build and deployment guide
- **[TROUBLESHOOTING](./TROUBLESHOOTING.md)** - Common issues and solutions

### Meta
- **[DOCUMENTATION_SUMMARY](./DOCUMENTATION_SUMMARY.md)** - Overview of all docs

---

## 📋 Documentation by Role

### For New Developers
1. [README](./README.md) - Understand what Arkived is
2. [QUICK_START](./QUICK_START.md) - Set up your environment
3. [ARCHITECTURE](./ARCHITECTURE.md) - Learn the system design
4. [FRONTEND_GUIDE](./FRONTEND_GUIDE.md) - Explore the React app
5. [API_REFERENCE](./API_REFERENCE.md) - Understand the API

### For Backend Engineers
1. [ARCHITECTURE](./ARCHITECTURE.md) - System overview
2. [DATABASE](./DATABASE.md) - Schema and queries
3. [API_REFERENCE](./API_REFERENCE.md) - Endpoint specifications
4. [AUTHENTICATION](./AUTHENTICATION.md) - Auth implementation
5. [CREDIT_SYSTEM](./CREDIT_SYSTEM.md) - Credit logic
6. [DEPLOYMENT](./DEPLOYMENT.md) - Worker deployment

### For Frontend Engineers
1. [FRONTEND_GUIDE](./FRONTEND_GUIDE.md) - React app structure
2. [API_REFERENCE](./API_REFERENCE.md) - API integration
3. [AUTHENTICATION](./AUTHENTICATION.md) - Auth flows
4. [TROUBLESHOOTING](./TROUBLESHOOTING.md) - Common issues

### For Product Managers
1. [README](./README.md) - Product overview
2. [ANALYSIS_ENGINE](./ANALYSIS_ENGINE.md) - Analysis features
3. [MIDTERM_GENERATOR](./MIDTERM_GENERATOR.md) - Exam generation
4. [CREDIT_SYSTEM](./CREDIT_SYSTEM.md) - Pricing model

### For DevOps Engineers
1. [DEPLOYMENT](./DEPLOYMENT.md) - Deployment procedures
2. [ARCHITECTURE](./ARCHITECTURE.md) - Infrastructure
3. [DATABASE](./DATABASE.md) - Database management
4. [TROUBLESHOOTING](./TROUBLESHOOTING.md) - Operations issues

---

## 🔍 Documentation by Topic

### Authentication & Security
- [AUTHENTICATION](./AUTHENTICATION.md) - Complete auth system
  - Password hashing (PBKDF2)
  - Session management
  - Token validation
  - Security best practices

### Database & Data
- [DATABASE](./DATABASE.md) - Complete database guide
  - Schema definitions
  - Relationships and indexes
  - Common queries
  - Data seeding
  - Migrations

### API Endpoints
- [API_REFERENCE](./API_REFERENCE.md) - All endpoints
  - Authentication endpoints
  - Course endpoints
  - Question endpoints
  - Analysis endpoints
  - Midterm generation
  - Credit management
  - Contact form

### Features
- [ANALYSIS_ENGINE](./ANALYSIS_ENGINE.md) - Exam analysis
  - Topic frequency analysis
  - Difficulty distribution
  - 14-element CODEX briefings
  - Pattern detection
  - Study strategies

- [MIDTERM_GENERATOR](./MIDTERM_GENERATOR.md) - Practice exams
  - Preset configurations
  - Scoring algorithm
  - Section filtering
  - Weight tuning

- [CREDIT_SYSTEM](./CREDIT_SYSTEM.md) - Credit mechanics
  - Plan types
  - Credit costs
  - Monthly resets
  - Transaction logging

### Frontend
- [FRONTEND_GUIDE](./FRONTEND_GUIDE.md) - React application
  - Project structure
  - Routing
  - Components
  - State management
  - API integration
  - Styling

### Operations
- [DEPLOYMENT](./DEPLOYMENT.md) - Deployment guide
  - Local development
  - Environment setup
  - Building
  - Cloudflare deployment
  - Monitoring

- [TROUBLESHOOTING](./TROUBLESHOOTING.md) - Problem solving
  - Authentication errors
  - Credit errors
  - Database issues
  - Build errors
  - Performance issues

---

## 📊 Current System Status

### Implemented Features ✅
- User authentication (PBKDF2)
- Credit system with plans
- **IBP Premium Briefing System** - 3-Type classification with Engineering Binder aesthetic
- **Practice System Redesign** - Index card UI with Engineering Library aesthetic
- 8 midterm topics (Ch 3 + 4)
- **36 exam questions** (not 33)
- **8 identified patterns** in question_patterns table
- Topic analysis with CODEX briefings
- **Practice midterm generation** - 6 presets (Balanced, Cram, Weakness, Technique, Exam, Comprehensive)
- Section filtering
- Dynamic stats endpoint
- Course analysis pages
- Question archive
- Contact form
- **Admin system** - requireAdmin middleware with x-admin-key header
- **LaTeX pipeline** - Auto-correction system with error handling
- **Data files** - ibp-content.json, techniqueMetadata.ts (894 lines), ibpTypes.ts

### In Progress 🚧
- Stripe payment integration
- Additional question content
- Solution quality improvements

### Planned 📋
- More courses beyond MTH240
- Advanced analytics
- Mobile app
- Collaborative study features

---

## 🎯 Common Tasks

### Setup & Development
```bash
# Clone and setup
git clone <repo>
cd exam-prep-platform

# Install dependencies
cd frontend && npm install
cd ../worker && npm install

# Start development
cd frontend && npm run dev
cd worker && wrangler dev
```
→ See [QUICK_START](./QUICK_START.md) for details

### API Testing
```bash
# Health check
curl https://arkived.clawdbotinstaller.workers.dev/api/health

# Login
curl -X POST https://arkived.clawdbotinstaller.workers.dev/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```
→ See [API_REFERENCE](./API_REFERENCE.md) for all endpoints

### Database Operations
```bash
# List tables
wrangler d1 execute testament-db --remote \
  --command="SELECT name FROM sqlite_master WHERE type='table'"

# Query questions
wrangler d1 execute testament-db --remote \
  --command="SELECT COUNT(*) FROM questions"
```
→ See [DATABASE](./DATABASE.md) for more queries

### Deployment
```bash
# Build frontend
cd frontend && npm run build
cp -r dist/* ../worker/public/

# Deploy worker (includes frontend)
cd ../worker && wrangler deploy
```
→ See [DEPLOYMENT](./DEPLOYMENT.md) for full guide

---

## 🔗 External Resources

### Technology Documentation
- [Cloudflare Workers](https://developers.cloudflare.com/workers/)
- [Cloudflare D1](https://developers.cloudflare.com/d1/)
- [Cloudflare Workers Assets](https://developers.cloudflare.com/workers/static-assets/)
- [Hono Framework](https://hono.dev/)
- [React](https://react.dev/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [React Router](https://reactrouter.com/)

### Project Files
- `.ai-coordination.md` - AI collaboration notes
- `docs/PRD.md` - Product requirements
- `docs/TECH_STACK.md` - Technology decisions
- `docs/plans/` - Implementation plans

---

## 📝 Documentation Standards

### Structure
Each documentation file follows this structure:
1. **Title and metadata** - What, when, status
2. **Overview** - High-level summary
3. **Detailed sections** - Core content
4. **Examples** - Working code samples
5. **Troubleshooting** - Common issues
6. **Related docs** - Cross-references

### Code Examples
- All examples are tested and working
- Include request/response formats
- Show error handling
- Provide context

### Maintenance
- Update after feature changes
- Keep examples current
- Cross-check related docs
- Note version information

---

## 🆘 Getting Help

### Documentation Issues
1. Check [TROUBLESHOOTING](./TROUBLESHOOTING.md) first
2. Search this index for relevant docs
3. Review related documentation files
4. Check `.ai-coordination.md` for recent changes

### Common Questions

**Q: How do I set up the project locally?**  
A: See [QUICK_START](./QUICK_START.md)

**Q: What API endpoints are available?**  
A: See [API_REFERENCE](./API_REFERENCE.md)

**Q: How does authentication work?**  
A: See [AUTHENTICATION](./AUTHENTICATION.md)

**Q: How do I deploy changes?**  
A: See [DEPLOYMENT](./DEPLOYMENT.md)

**Q: What's the database schema?**  
A: See [DATABASE](./DATABASE.md)

**Q: How does the credit system work?**  
A: See [CREDIT_SYSTEM](./CREDIT_SYSTEM.md)

**Q: How are practice exams generated?**  
A: See [MIDTERM_GENERATOR](./MIDTERM_GENERATOR.md)

**Q: What are CODEX briefings?**  
A: See [ANALYSIS_ENGINE](./ANALYSIS_ENGINE.md)

---

## 📈 Documentation Statistics

- **Total Files:** 13 documents (including this index)
- **Total Content:** ~6,500+ lines
- **Code Examples:** 100+ working examples
- **API Endpoints:** 30+ documented
- **Coverage:** Complete system documentation

---

## 🔄 Recent Updates

### February 8, 2026
- ✅ Created comprehensive documentation suite
- ✅ Documented 8 midterm topics
- ✅ Added CODEX briefing system documentation
- ✅ Updated API reference with new endpoints
- ✅ Documented section filtering feature
- ✅ Added dynamic stats endpoint
- ✅ Created this INDEX file
- ✅ **Added IBP Premium Briefing System** - 3-Type classification
- ✅ **Added Practice System Redesign** - Index card UI
- ✅ **Updated question count to 36** (from 33)
- ✅ **Added 6 midterm presets** (from 3)
- ✅ **Added admin system documentation** - requireAdmin middleware
- ✅ **Added LaTeX pipeline documentation** - Auto-correction system
- ✅ **Added data files documentation** - ibp-content.json, techniqueMetadata.ts, ibpTypes.ts
- ✅ **Added 8 identified patterns** in question_patterns table

---

## 📞 Contact & Support

### For Development Questions
- Check documentation first
- Review `.ai-coordination.md` for recent changes
- Test with provided examples

### For Production Issues
- Check [TROUBLESHOOTING](./TROUBLESHOOTING.md)
- Review Cloudflare logs
- Verify environment variables

---

**Documentation Version:** 1.0  
**Last Updated:** February 8, 2026  
**Maintained By:** Kiro AI  
**Status:** Complete and Current
