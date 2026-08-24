const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")

const app = express()

app.use(express.json())
app.use(cookieParser())
/**
 * Allow the local dev server plus the deployed frontend. CLIENT_URL can add
 * another origin without a code change, but the deployed URL is listed here
 * so the app works even if that variable is unset or stale.
 */
const allowedOrigins = [
    process.env.CLIENT_URL,
    "http://localhost:5173",
    "https://interview-ai-5-t2r3.onrender.com"
].filter(Boolean)

app.use(cors({
    origin: (origin, callback) => {
        /* requests with no origin are curl/server-to-server, not browsers */
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
        callback(new Error(`Origin ${origin} is not allowed by CORS`))
    },
    credentials: true
}))

/* require all the routes here */
const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")


/* using all the routes here */
app.use("/api/auth", authRouter)
app.use("/api/interview", interviewRouter)


/* health check — reports DB connectivity without exposing any credentials */
const mongoose = require("mongoose")

app.get("/api/health", (req, res) => {
    const states = [ "disconnected", "connected", "connecting", "disconnecting" ]
    const uri = process.env.MONGO_URI || ""

    res.json({
        server: "up",
        database: states[ mongoose.connection.readyState ] ?? "unknown",
        host: mongoose.connection.host || null,
        dbName: mongoose.connection.name || null,
        mongoUriIsSet: Boolean(uri),
        /* just the cluster hostname, never the username or password */
        mongoUriCluster: (uri.match(/@([^/?]+)/) || [])[ 1 ] || null,
        nodeEnv: process.env.NODE_ENV || null,
        clientUrl: process.env.CLIENT_URL || null
    })
})


/* central error handler — must stay after the routes */
app.use((err, req, res, next) => {
    console.error("SERVER ERROR:", err)
    res.status(err.status || err.statusCode || 500).json({
        message: err.message || "Something went wrong. Please try again."
    })
})


module.exports = app