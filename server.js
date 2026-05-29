const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mySql = require('mysql2');
const db = require('./db');
const { error } = require('node:console');


const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.json());


app.get('/', (req, res) => {
    res.send('Welcome to the Travel Agency API');
});


//START THE SERVER
app.listen(3000, () => {
    console.log('Server is running on http://localhost:3000');
});


// REGISTER ROUTE
app.post('/register', (req, res) => {
    const { name, email, password } = req.body;
    
    const sql = 'INSERT INTO register (name, email, password) VALUES (?, ?, ?)';

    db.query(sql, [name, email, password], (err, result) => {
       if (err) {

    console.error(err);

    // Duplicate email error
    if (err.code === 'ER_DUP_ENTRY') {

        return res.json({
            success: false,
            message: 'Email already exists. Please use another email or login.'
        });

    }

    // Other errors
    return res.json({
        success: false,
        message: 'An error occurred while registering. Please try again later.'
    });
}   
// Successful registration
res.json({
    success: true,
    message: 'Registration successful! You can now login.'
});
    });
});

// LOGIN ROUTE
app.post('/login', (req, res) => {
    const { email, password } = req.body;  
    const sql = 'SELECT * FROM register WHERE email = ? AND password = ?';

    db.query(sql, [email, password], (err, results) => {
        if (err) {
            console.error(err);
            return res.json({ success: false, error: err.message });
        }
        if (results.length > 0) {
            res.json({ success: true, message: 'Login successful'});
        } else {
            res.json({ success: false, message: 'Invalid email or password' });
        }
    });
});

//IF USER FORGETS PASSWORD
app.post('/forgot-password', (req, res) => {

    const { email, newPassword } = req.body;

    const sql =
    'UPDATE register SET password = ? WHERE email = ?';

    db.query(sql, [newPassword, email], (err, result) => {

        if(err){

            console.log(err);

            return res.json({
                success: false,
                message: 'Database error'
            });

        }

        // Email not found
        if(result.affectedRows === 0){

            return res.json({
                success: false,
                message: 'Email not found'
            });

        }

        // Success
        res.json({
            success: true,
            message: 'Password updated successfully'
        });

    });

});



// BOOK CAB ROUTE
app.post('/book-cab', (req, res) => {

    const {name,phone,email,pickup,destination,travel_date,pickup_time,passengers,cab_type,trip_type,notes} = req.body;

    // Validation
    if(
        !name ||
        !phone ||
        !email ||
        !pickup ||
        !destination ||
        !travel_date ||
        !pickup_time ||
        !passengers ||
        !cab_type ||
        !trip_type
    ){

        return res.json({
            success: false,
            message: 'Please fill all required fields'
        });

    }

    const sql = `
        INSERT INTO bookings
        (
            name,
            phone,
            email,
            pickup,
            destination,
            travel_date,
            pickup_time,
            passengers,
            cab_type,
            trip_type,
            notes
        )

        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(

        sql,

        [
            name,
            phone,
            email,
            pickup,
            destination,
            travel_date,
            pickup_time,
            passengers,
            cab_type,
            trip_type,
            notes
        ],

        (err, result) => {

            if(err){

                console.error(err);

                return res.json({
                    success: false,
                    message: 'Booking failed'
                });

            }

            res.json({
                success: true,
                message: 'Cab booked successfully 🚖'
            });

        }

    );

});

// ADD DESTINATION

app.post('/add-destination', (req, res) => {

    const { title, description, image } = req.body;

    const sql = `
    INSERT INTO destinations
    (title, description, image)
    VALUES (?, ?, ?)
    `;

    db.query(

        sql,

        [title, description, image],

        (err, result) => {

            if(err){

                console.log(err);

                return res.json({

                    success:false,
                    message:'Failed to add destination'

                });

            }

            res.json({

                success:true,
                message:'Destination added successfully'

            });

        }

    );

});

// GET DESTINATIONS

app.get('/destinations', (req, res) => {

    const sql = 'SELECT * FROM destinations';

    db.query(sql, (err, results) => {

        if(err){

            return res.json([]);

        }

        res.json(results);

    });

});

// GET ALL BOOKINGS

app.get('/all-bookings', (req, res) => {

    const sql = 'SELECT * FROM bookings ORDER BY id DESC';

    db.query(sql, (err, results) => {

        if(err){

            console.log(err);

            return res.json({
                success:false,
                message:'Failed to fetch bookings'
            });

        }

        res.json({
            success:true,
            bookings:results
        });

    });

});

// DELETE BOOKING

app.delete('/delete-booking/:id', (req, res) => {

    const id = req.params.id;

    const sql =
    'DELETE FROM bookings WHERE id = ?';

    db.query(sql, [id], (err, result) => {

        if(err){

            console.log(err);

            return res.json({
                success:false,
                message:'Failed to delete booking'
            });

        }

        res.json({
            success:true,
            message:'Booking deleted successfully'
        });

    });

});