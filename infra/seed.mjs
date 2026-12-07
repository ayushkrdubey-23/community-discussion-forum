#!/usr/bin/env node
import { execSync } from 'child_process';

execSync('npm run db:generate', { stdio: 'inherit', cwd: 'apps/api' });
execSync('npm run db:push', { stdio: 'inherit', cwd: 'apps/api' });
execSync('npm run db:seed', { stdio: 'inherit', cwd: 'apps/api' });
console.log('Database seeded successfully');
