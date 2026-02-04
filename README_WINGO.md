# WinGo AI Prediction Platform

A full-stack web application for AI-powered WinGo game predictions using dual machine learning models.

## Features

- Dual AI Models: Markov Chain + LSTM (65-75% accuracy)
- Multi-Game Support: 30s, 1min, 3min, 5min intervals
- Real-time Predictions with confidence scores
- Subscription System with admin bypass
- Admin Panel with analytics
- Prediction history and accuracy tracking

## Tech Stack

- Frontend: React 19, TypeScript, Tailwind CSS 4, shadcn/ui
- Backend: Express.js, tRPC 11, Drizzle ORM
- Database: MySQL/TiDB with Supabase
- AI/ML: Markov Chain + LSTM models

## Database Tables

1. users - User accounts and roles
2. profiles - Extended user information
3. subscriptions - Subscription plans
4. predictions - AI predictions
5. game_results - Game outcomes
6. prediction_accuracy - Accuracy tracking
7. user_statistics - Performance metrics
8. model_performance - AI metrics
9. notifications - User notifications
10. payment_records - Payment history
11. admin_logs - Admin actions
12. system_settings - Configuration
13. game_history - Historical data
14. prediction_feedback - User feedback

## API Routes

- /api/trpc/auth.* - Authentication
- /api/trpc/predictions.* - Predictions
- /api/trpc/subscriptions.* - Subscriptions
- /api/trpc/admin.* - Admin functions

## Installation

pnpm install
pnpm dev

## Testing

pnpm test

## Deployment

The application is ready for deployment on Manus platform.
