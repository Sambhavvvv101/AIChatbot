MongoDB Atlas setup for Smart Mental Health Companion

1. Create or sign in to your MongoDB Atlas account:
   https://www.mongodb.com/cloud/atlas/register

2. Create a free cluster:
   - Choose the free tier
   - Pick any nearby region
   - Keep the default provider settings unless you have a preference

3. Create a database user:
   - Username: choose any username you want
   - Password: generate and save a strong password

4. Allow network access:
   - For development, add your current IP
   - If Atlas asks, you can also use `0.0.0.0/0` temporarily for testing

5. Get the connection string:
   - Click `Connect`
   - Choose `Drivers`
   - Copy the URI that looks like:
     `mongodb+srv://<username>:<password>@cluster-name.xxxxx.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`

6. Replace placeholders:
   - Replace `<username>` with your Atlas username
   - Replace `<password>` with your Atlas password

7. Put the final URI in your project `.env` file later as:
   `MONGO_URI=your_atlas_connection_string`

8. Optional test database name:
   Append a database name before the `?`, for example:
   `mongodb+srv://username:password@cluster-name.xxxxx.mongodb.net/smart_mental_health?retryWrites=true&w=majority&appName=Cluster0`

9. Compass:
   - Open MongoDB Compass
   - Paste the same URI
   - Click connect

Recommended database name:
`smart_mental_health`
