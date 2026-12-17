# cs554-final-project

# Dependencies

- Have docker properly installed to be able to run docker commands

# Launch program

- Ensure .env is present in root folder.
- Run "docker compose up --build" to launch.
- Wait for the frontend and backend docker containers to start, and then run "docker compose exec backend npm run seed" to seed all initial star database into mongodb, index the stars into elasticsearch, setup a default user into the user collection in mongodb, get rid of all user favorites, and flush redis.
- Login as bob123 using:
    - Email: bob@gmail.com
    - Password: Finall1$
- Or signup as your own user to be able to favorite stars and see your star history.


- Note: if you want highlights to work for the code (not needed for application launching due to docker), run npm i in both the frontend and backend folders.