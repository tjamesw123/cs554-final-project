# cs554-final-project

# Dependencies

- Have docker properly installed to be able to run docker commands

# Launch program

- Ensure .env is present in root folder.
- Run "docker compose up --build" to launch.
- Run "docker compose exec backend npm run seed" to seed all initial star database into mongodb, index the stars into elasticsearch, setup a default user into the user collection in mongodb, get rid of all user favorites, and flush redis.
- Login as bob123 using:
    - Email: bob@gmail.com
    - Password: Finall1$
- Or signup as your own user to be able to favorite stars and see your star history.
