# cs554-final-project

# Dependencies

- Have docker properly installed to be able to run docker commands

# Launch program

- Run "docker compose up --build" to launch 
- Run "docker compose exec backend npm run seed" to seed all initial star database into mongodb, index the stars into elasticsearch, setup a default user into the user collection in mongodb, get rid of all user favorites, and flush redis.