require('dotenv').config();
const bcrypt = require('bcrypt');
const jsforce = require('jsforce');
const session = require('express-session');
const express = require('express');
const app = express();

app.use(express.json());

// importing sensitive information from .env file
const { INSTANCE_URL, CLIENT_ID, CLIENT_SECRET, SESSION_SECRET } = process.env;

// session management
app.use(session({
    secret: SESSION_SECRET, 
    resave: false, 
    saveUninitialized: false, 
    cookie: {
        maxAge: 1000 * 60 * 60, // 1hr in milliseconds
        httpOnly: true, // XSS protection
        secure: false, // allowed from HTTP
        sameSite: 'strict' // CSRF protection
    }
}));

// creating connection to the salesforce rest api with jsforce
const conn = new jsforce.Connection({
    loginUrl: INSTANCE_URL,
    instanceUrl: INSTANCE_URL,
    oauth2: {
        clientId: CLIENT_ID,
        clientSecret: CLIENT_SECRET
    }
});

// token management
async function ensureAuthorized() {
    if(!conn.accessToken) {
        await conn.authorize({
            grant_type: 'client_credentials'
        });
    }
}

// middleware for session management
function isAuthorized(req, res, next) {
    if(req.session.user) {
        next();
    } else {
        res.json({ isSucess: false, message: 'Please login to continue...' });
    }
}

app.post('/changePassword', async (req, res) => {
    try {
        await ensureAuthorized();

        const userGivenOtp = req.body.otp;

        if(userGivenOtp != req.session.otps.otp) {
            req.json({ isSuccess: false, message: 'Given a wrong otp.' });
            return;
        }

        if(req.body.password != req.body.reEnteredPassword) {
            req.json({ isSuccess: false, message: 'Password is not matching with Re-Entered Password. Please give same password is both fields.' });
            return;
        }

        const newPasswordHash = await bcrypt.hash(req.body.password, 10);

        try {
            const records = await conn.sobject('App_User__c')
                .find({ Email__c: req.body.email })
                .update({ Password__c: newPasswordHash });
                // .execute();

            console.log('Total records updated: ' + records.length);
            res.json({ isSuccess: true, message: 'Successfully updated password.', redirectUrl: './signin.html' });
        } catch(err) {
            console.error(err);
            res.json({ isSuccess: false, message: 'An error occurred: ' + err.message });
        }
    } catch(err) {
        console.log('API Error: ', err);

        if(err.errorCode === 'INVALID_SESSION_ID') {
            conn.accessToken = null;
        }

        res.status(500).json({ error: 'Failed to fetch data' });
    }
});

app.post('/otp', async (req, res) => {
    try {
        await ensureAuthorized();

        const query = 'SELECT Id, Name FROM App_User__c WHERE Email__c = \'' + req.body.email + '\' LIMIT 1';
        const appUser = await conn.query(query);

        if(!appUser || appUser.totalSize == 0) {
            res.json({ isSuccess: false });
            return;
        }

        const response = await conn.apex.post('/App_User__c/', { email: req.body.email });
        console.log(response);

        if(response.length > 6) {
            res.json({ isSuccess: false, message: 'Failed to send OTP.' });
            return;
        }

        req.session.otps = { otp: response };
        res.json({ isSuccess: true, message: 'OTP sent successfully' });
        // const otp = response.json();
        // console.log(otp);
    } catch(err) {
        console.log('API Error: ', err);

        if(err.errorCode === 'INVALID_SESSION_ID') {
            conn.accessToken = null;
        }

        res.status(500).json({ error: 'Failed to fetch data' });
    }
});

// login path
app.post('/login', async (req, res) => {
    try {
        await ensureAuthorized();

        const appUser = await conn.query('SELECT Id, Name, Password__c FROM App_User__c WHERE Name = \'' + 
                                            req.body.username + '\' LIMIT 1');

        if(appUser != null && appUser.totalSize != 0) {
            const passwordHash = appUser.records[0].Password__c;
            const match = await bcrypt.compare(req.body.password, passwordHash);

            if(match) {
                req.session.user = { username: appUser.records[0].Name };

                res.json({ isSuccess: true, redirectUrl: '/signInSuccess.html' });
            } else {
                res.json({ isSuccess: false });
            }
        } else {
            res.json({ isSuccess: false });
        }
        
    } catch(err) {
        console.log('API Error: ', err);

        if(err.errorCode === 'INVALID_SESSION_ID') {
            conn.accessToken = null;
        }

        res.status(500).json({ error: 'Failed to fetch data' });
    }
});


// signup path
app.post('/signup', async (req, res) => {
    try {
        await ensureAuthorized();

        const query = 'SELECT Id FROM App_User__c WHERE Name = \'' + req.body.username + 
                      '\' OR Email__c = \'' + req.body.email + '\'';
        const appUser = await conn.query(query);

        if(appUser && appUser.totalSize > 0) {
            res.json({ isSuccess: false });
            return;
        }

        const hashedPassword = await bcrypt.hash(req.body.password, 10);

        const newUser = await conn.sobject('App_User__c').create({
            Name: req.body.username,
            Email__c: req.body.email,
            Password__c: hashedPassword
        });

        if(newUser != null && newUser.id != null) {
            req.session.user = { username: req.body.username };
            res.json({ isSuccess: true, redirectUrl: '/signInSuccess.html' });
        } else {
            res.json({ isSuccess: false })
        }
    } catch(err) {
        console.log('API Error: ', err);

        if(err.errorCode === 'INVALID_SESSION_ID') {
            conn.accessToken = null;
        }

        res.status(500).json({ error: 'Failed to fetch data' });
    }
});

// getInfo path
app.get('/getInfo', isAuthorized, async (req, res) => {
    try {
        await ensureAuthorized();

        res.json({ isSuccess: true, message: 'Sign In Successful' });
    } catch(err) {
        console.log('API Error: ', err);

        if(err.errorCode === 'INVALID_SESSION_ID') {
            conn.accessToken = null;
        }

        res.status(500).json({ isSuccess: false, message: err });
    }
});

app.use(express.static('public'));

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => console.log(`Server is running at http://localhost:${PORT}`));