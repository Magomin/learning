# System design Resources

## Knowledge

Primary sources, one per mechanism: the documentation or the paper of a system that does it.

- [NGINX, HTTP Load Balancing](https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/)
  Balancing methods and health checks. Lesson 0001.
- [AWS ElastiCache, Caching strategies](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Strategies.html)
  Lazy loading, stale data, TTL. Lesson 0002.
- [PostgreSQL documentation](https://www.postgresql.org/docs/current/)
  Use for: anything about a relational database. [Indexes: Introduction](https://www.postgresql.org/docs/current/indexes-intro.html) (lesson 0003; « un vrai B-tree range beaucoup de clés dans chaque nœud » is general knowledge, not from that page), [Log-Shipping Standby Servers](https://www.postgresql.org/docs/current/warm-standby.html) (lesson 0004).
- [MongoDB, Choose a Shard Key](https://www.mongodb.com/docs/manual/core/sharding-choose-a-shard-key/)
  What makes a good or a bad shard key. Lesson 0005.
- [Paper: "Dynamo: Amazon's Highly Available Key-value Store"](https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html)
  Section 4.2: consistent hashing and virtual nodes. Lesson 0006.
- [RabbitMQ, tutorial 2: Work Queues](https://www.rabbitmq.com/tutorials/tutorial-two-python)
  Workers, acknowledgements, a queue as a buffer. Lesson 0007.
- [Stripe, "Scaling your API with rate limiters"](https://stripe.com/blog/rate-limiters)
  Token bucket, and the kinds of limiter a real API runs. Lesson 0008.
- [Martin Kleppmann, "Please stop calling databases CP or AP"](https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html)
  What CAP says and what it does not. Lesson 0009.
- [Course: Learn System Design](https://learnsystem.design/)
  Free visual course. Linked from each lesson as the same idea told another way; its text and pictures are never copied. Pages linked: caching, indexes and Bloom filters, replication and lag, partitioning, consistent hashing, queues as buffers, rate limiting algorithms, CAP theorem.
- [Course: Designed to Scale](https://designed-to-scale.vercel.app/)
  The isometric course whose look started this site. Only "Load Balancing" and "Vertical vs Horizontal" were ready when checked (2027-01-01): cited in lesson 0001 only.

## Wisdom (Communities)

None yet: Matthieu has not been asked whether he wants one.

## Gaps

- No lesson yet for the other chapters of the programme (see `subject.js`).
- _Designing Data-Intensive Applications_ (Kleppmann) is the reference book for this subject but is not free: not read, not cited.
