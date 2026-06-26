const request = require('supertest');
const mongoose = require('mongoose');
const { app, server } = require('../server');
const { disconnectDB } = require('../config/db');
const User = require('../models/User');
const Task = require('../models/Task');
const Activity = require('../models/Activity');

beforeEach(async () => {
  // Clear collections before each test to ensure test isolation
  if (mongoose.connection.readyState === 1) {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      await collections[key].deleteMany();
    }
  }
});

afterAll(async () => {
  // Close the express server and disconnect from MongoDB to avoid open handles
  await new Promise((resolve) => server.close(resolve));
  await disconnectDB();
});

describe('Task Management API Tests', () => {
  const testUser = {
    username: 'testuser',
    email: 'testuser@example.com',
    password: 'password123',
  };

  const anotherUser = {
    username: 'anotheruser',
    email: 'anotheruser@example.com',
    password: 'password123',
  };

  describe('Auth Endpoints', () => {
    test('POST /api/auth/register - Should register a new user successfully', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send(testUser);

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('token');
      expect(res.body.username).toBe(testUser.username);
      expect(res.body.email).toBe(testUser.email);
    });

    test('POST /api/auth/register - Should fail if email already exists', async () => {
      // Register first user
      await request(app)
        .post('/api/auth/register')
        .send(testUser);

      // Try registering same user details again
      const res = await request(app)
        .post('/api/auth/register')
        .send(testUser);

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
    });

    test('POST /api/auth/login - Should login successfully with correct credentials', async () => {
      // Register user
      await request(app)
        .post('/api/auth/register')
        .send(testUser);

      // Login
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password,
        });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('token');
      expect(res.body.email).toBe(testUser.email);
    });

    test('POST /api/auth/login - Should fail to login with wrong credentials', async () => {
      // Register user
      await request(app)
        .post('/api/auth/register')
        .send(testUser);

      // Login with wrong password
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'wrongpassword',
        });

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('error');
    });
  });

  describe('Task Endpoints', () => {
    let token;
    let userId;

    beforeEach(async () => {
      // Create user and get token
      const res = await request(app)
        .post('/api/auth/register')
        .send(testUser);
      token = res.body.token;
      userId = res.body._id;
    });

    test('POST /api/tasks - Should create a task when authenticated', async () => {
      const taskData = {
        title: 'Complete assessment',
        description: 'Implement backend and frontend logic',
        dueDate: new Date(Date.now() + 86400000), // tomorrow
        status: 'To Do',
        priority: 'High',
      };

      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send(taskData);

      expect(res.status).toBe(201);
      expect(res.body.title).toBe(taskData.title);
      expect(res.body.user).toBe(userId);
    });

    test('POST /api/tasks - Should fail to create a task when unauthorized', async () => {
      const taskData = {
        title: 'Unauthorized task',
        dueDate: new Date(),
      };

      const res = await request(app)
        .post('/api/tasks')
        .send(taskData);

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('error');
    });

    test('GET /api/tasks - Should only retrieve tasks belonging to authenticated user', async () => {
      // User 1 creates task
      await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'User 1 task',
          dueDate: new Date(),
        });

      // User 2 registers and creates task
      const user2Res = await request(app)
        .post('/api/auth/register')
        .send(anotherUser);
      const token2 = user2Res.body.token;

      await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token2}`)
        .send({
          title: 'User 2 task',
          dueDate: new Date(),
        });

      // Get tasks for User 1
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].title).toBe('User 1 task');
    });
  });

  describe('Feed Endpoint', () => {
    test('GET /api/feed - Should return public feed showing actions', async () => {
      // Register and get token
      const registerRes = await request(app)
        .post('/api/auth/register')
        .send(testUser);
      const token = registerRes.body.token;

      // Create a task to trigger an activity
      await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Create feed test task',
          dueDate: new Date(),
        });

      // Fetch public feed
      const res = await request(app).get('/api/feed');

      expect(res.status).toBe(200);
      expect(res.body.length).toBeGreaterThanOrEqual(1);
      expect(res.body[0].action).toBe('created');
      expect(res.body[0].taskTitle).toBe('Create feed test task');
      expect(res.body[0].username).toBe(testUser.username);
    });
  });
});
