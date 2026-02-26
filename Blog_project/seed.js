require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Article = require('./models/Article');
const Comment = require('./models/Comment');

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB for seeding');

        // Clear existing data
        await User.deleteMany({});
        await Article.deleteMany({});
        await Comment.deleteMany({});
        console.log('🧹 Cleared existing data');

        // Create users
        const adminUser = await User.create({
            username: 'admin',
            email: 'admin@blogverse.com',
            password: 'admin123',
            role: 'admin'
        });

        const john = await User.create({
            username: 'john_doe',
            email: 'john@example.com',
            password: 'john123',
            role: 'user'
        });

        const jane = await User.create({
            username: 'jane_smith',
            email: 'jane@example.com',
            password: 'jane123',
            role: 'user'
        });

        const alex = await User.create({
            username: 'alex_dev',
            email: 'alex@example.com',
            password: 'alex123',
            role: 'user'
        });

        console.log('👥 Created users: admin, john_doe, jane_smith, alex_dev');

        // Create articles
        const articles = await Article.insertMany([
            {
                title: 'Getting Started with Node.js and Express',
                content: `Node.js has revolutionized the way we build web applications. Combined with Express.js, it provides a powerful and flexible framework for creating server-side applications.\n\nExpress.js is a minimal and flexible Node.js web application framework that provides a robust set of features for web and mobile applications. It provides a thin layer of fundamental web application features, without obscuring Node.js features.\n\nIn this article, we will explore the basics of setting up a Node.js project with Express, creating routes, handling middleware, and building RESTful APIs. Whether you're a beginner or an experienced developer, this guide will help you understand the core concepts of Express.js development.\n\nKey topics covered:\n- Setting up your development environment\n- Creating your first Express server\n- Understanding middleware\n- Route handling and parameters\n- Error handling best practices\n- Serving static files\n- Template engines like EJS`,
                author: adminUser._id,
                createdAt: new Date('2024-01-15')
            },
            {
                title: 'Understanding JWT Authentication in Modern Web Apps',
                content: `JSON Web Tokens (JWT) have become the de facto standard for authentication in modern web applications. Unlike traditional session-based authentication, JWT provides a stateless mechanism for verifying user identity.\n\nA JWT consists of three parts: Header, Payload, and Signature. The header contains the token type and the signing algorithm. The payload contains claims about the user. The signature is used to verify the token hasn't been tampered with.\n\nAdvantages of JWT:\n- Stateless authentication\n- Cross-domain support\n- Mobile-friendly\n- Performance benefits\n- Scalability\n\nIn this article, we dive deep into implementing JWT authentication with Node.js, including token generation, verification, refresh tokens, and security best practices. We also cover storing tokens in HTTP-only cookies for enhanced security.`,
                author: john._id,
                createdAt: new Date('2024-02-20')
            },
            {
                title: 'MongoDB Schema Design Patterns for Scalable Applications',
                content: `Designing the right schema is crucial for building scalable MongoDB applications. Unlike relational databases, MongoDB gives you the flexibility to model your data in ways that best suit your application's access patterns.\n\nCommon patterns include:\n\n1. Embedded Documents Pattern - Store related data in a single document for data that is accessed together.\n\n2. Reference Pattern - Use references between documents when data is accessed independently or when documents could grow unboundedly.\n\n3. Subset Pattern - Store a subset of a related collection's fields in the parent document.\n\n4. Bucket Pattern - Group related data into fixed-size "buckets" for time-series or IoT data.\n\n5. Extended Reference Pattern - Include frequently accessed fields from a referenced document.\n\nChoosing the right pattern depends on your read/write ratio, data growth, and query patterns. In this article, we explore each pattern with real-world examples.`,
                author: jane._id,
                createdAt: new Date('2024-03-10')
            },
            {
                title: 'Building RESTful APIs: Best Practices and Common Pitfalls',
                content: `REST (Representational State Transfer) is an architectural style for designing networked applications. When building REST APIs, following established best practices ensures your API is intuitive, maintainable, and scalable.\n\nBest Practices:\n- Use nouns for endpoints (e.g., /users, /articles)\n- Use HTTP methods correctly (GET, POST, PUT, DELETE)\n- Return appropriate status codes\n- Implement pagination for large datasets\n- Version your API\n- Use consistent error formatting\n- Implement proper authentication and authorization\n\nCommon Pitfalls:\n- Not using proper HTTP status codes\n- Ignoring error handling\n- Poor naming conventions\n- Not implementing rate limiting\n- Missing input validation\n- Inconsistent response structures\n\nThis comprehensive guide walks you through creating production-ready REST APIs with Express.js, complete with error handling, validation, and documentation.`,
                author: alex._id,
                createdAt: new Date('2024-04-05')
            },
            {
                title: 'CSS Modern Design Systems: From Basics to Advanced',
                content: `A well-structured design system is the foundation of any great user interface. Modern CSS has evolved significantly with features like Custom Properties, Flexbox, Grid, and Container Queries.\n\nKey Components of a Design System:\n\n1. Color Palette - Define primary, secondary, accent, and neutral colors using CSS custom properties for easy theming.\n\n2. Typography Scale - Establish a consistent type hierarchy with appropriate sizes, weights, and line heights.\n\n3. Spacing System - Use a consistent spacing scale (4px, 8px, 16px, 24px, 32px, 48px, 64px) for margins and paddings.\n\n4. Component Library - Build reusable components like buttons, cards, forms, and navigation elements.\n\n5. Responsive Breakpoints - Define breakpoints that work for your content, not specific devices.\n\n6. Animation Guidelines - Create consistent motion design with appropriate durations and easing functions.\n\nIn this article, we build a complete design system from scratch using modern CSS techniques, including dark mode support and smooth transitions.`,
                author: adminUser._id,
                createdAt: new Date('2024-05-12')
            },
            {
                title: 'The Complete Guide to EJS Templating Engine',
                content: `EJS (Embedded JavaScript) is a simple templating language that lets you generate HTML markup with plain JavaScript. It's one of the most popular template engines for Node.js applications.\n\nCore EJS Tags:\n- <%= %> - Outputs the value (HTML escaped)\n- <%- %> - Outputs the unescaped value (raw HTML)\n- <% %> - Executes JavaScript code\n- <%# %> - Comment tag\n- <%_ %> - Whitespace slurping tag\n\nAdvanced Features:\n- Partials and Includes\n- Layouts\n- Custom Delimiters\n- Client-side rendering\n- Caching for production\n\nEJS is perfect for server-rendered applications where you need the full power of JavaScript in your templates. Combined with Express.js, it provides a smooth developer experience for building dynamic web pages.\n\nThis guide covers everything from basic syntax to advanced patterns like nested layouts and component-based architecture.`,
                author: jane._id,
                createdAt: new Date('2024-06-08')
            }
        ]);

        console.log(`📝 Created ${articles.length} articles`);

        // Update users with article references
        await User.findByIdAndUpdate(adminUser._id, {
            $push: { articles: { $each: [articles[0]._id, articles[4]._id] } }
        });
        await User.findByIdAndUpdate(john._id, {
            $push: { articles: articles[1]._id }
        });
        await User.findByIdAndUpdate(jane._id, {
            $push: { articles: { $each: [articles[2]._id, articles[5]._id] } }
        });
        await User.findByIdAndUpdate(alex._id, {
            $push: { articles: articles[3]._id }
        });

        // Create comments
        const comments = await Comment.insertMany([
            { text: 'Great introduction to Node.js! Very helpful for beginners.', user: john._id, article: articles[0]._id },
            { text: 'I wish you covered clustering and worker threads too.', user: jane._id, article: articles[0]._id },
            { text: 'This JWT article saved me hours of debugging. Thanks!', user: alex._id, article: articles[1]._id },
            { text: 'How does refresh token rotation work exactly?', user: adminUser._id, article: articles[1]._id },
            { text: 'The bucket pattern is exactly what I needed for my IoT project.', user: john._id, article: articles[2]._id },
            { text: 'Excellent REST API guide. Bookmarked for future reference!', user: jane._id, article: articles[3]._id },
            { text: 'Clean and comprehensive. Love the pitfalls section.', user: adminUser._id, article: articles[3]._id },
            { text: 'This design system approach changed how I write CSS.', user: alex._id, article: articles[4]._id },
            { text: 'CSS custom properties are game changers!', user: john._id, article: articles[4]._id },
            { text: 'EJS is underrated. This guide proves it.', user: alex._id, article: articles[5]._id },
        ]);

        console.log(`💬 Created ${comments.length} comments`);

        // Add comments to articles
        await Article.findByIdAndUpdate(articles[0]._id, {
            $push: { comments: { $each: [comments[0]._id, comments[1]._id] } }
        });
        await Article.findByIdAndUpdate(articles[1]._id, {
            $push: { comments: { $each: [comments[2]._id, comments[3]._id] } }
        });
        await Article.findByIdAndUpdate(articles[2]._id, {
            $push: { comments: comments[4]._id }
        });
        await Article.findByIdAndUpdate(articles[3]._id, {
            $push: { comments: { $each: [comments[5]._id, comments[6]._id] } }
        });
        await Article.findByIdAndUpdate(articles[4]._id, {
            $push: { comments: { $each: [comments[7]._id, comments[8]._id] } }
        });
        await Article.findByIdAndUpdate(articles[5]._id, {
            $push: { comments: comments[9]._id }
        });

        console.log('\n✅ Seed completed successfully!');
        console.log('\n📋 Login Credentials:');
        console.log('────────────────────────────────');
        console.log('  Admin:    admin@blogverse.com  /  admin123');
        console.log('  User 1:   john@example.com     /  john123');
        console.log('  User 2:   jane@example.com     /  jane123');
        console.log('  User 3:   alex@example.com     /  alex123');
        console.log('────────────────────────────────\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seed error:', error);
        process.exit(1);
    }
};

seedData();
