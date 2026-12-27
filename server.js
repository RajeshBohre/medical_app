var express = require('express');

var app = express();
var path = require("path");
var cors = require('cors')
var bodyParser = require('body-parser');
//var studentModel = require('./student-model');
var mongo = require("mongoose");
mongo.set('debug', true);
//const DB = "mongodb://localhost:27017/medicalbill"
//const DB = ""
const DB = "mongodb+srv://rajeshkh76:rajesh@cluster0.2e8kjso.mongodb.net/medicalbill?retryWrites=true&w=majority"
// var db = mongo.connect(DB, function (err, response) {
//     if (err) { console.log(err); }
//     else { console.log('Connected to ' + db, ' + ', response); }
// });
mongo.connect(DB)
  .then(() => {
    console.log('Connected to DB:', mongo.connection?.db?.databaseName);
  })
  .catch((err) => {
    console.error('Mongo connect error:', err);
  });

app.use(cors())
app.use(bodyParser.json({ limit: '5mb' }));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(function (req, res, next) {
    app.use(function (req, res, next) {
        // Website you wish to allow to connect
        res.setHeader('Access-Control-Allow-Origin', 'http://127.0.0.1:4200/home, http://127.0.0.1:8082/api/');

        // Request methods you wish to allow
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, PATCH, DELETE');

        // Request headers you wish to allow
        res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With,content-type');

        // Set to true if you need the website to include cookies in the requests sent
        // to the API (e.g. in case you use sessions)
        res.setHeader('Access-Control-Allow-Credentials', true);

        res.setHeader('Content-Security-Policy', 'upgrade-insecure-requests')

        // Pass to next layer of middleware
        next();
    });
    next();
});
var Schema = mongo.Schema;
var billSchema = new Schema({
    billDate: { type: String, required: true },
    patientName: { type: String, required: true },
    billAmount: { type: String, required: true },
    billType: { type: String, required: true, default: "hospital" },
    invoiceNumber: { type: String, required: true, default: "123" }
}, { versionKey: false });
var billModel = mongo.model('bills', billSchema, 'bills');
var billSchema = new Schema({
    billDate: { type: String, required: true },
    patientName: { type: String, required: true },
    billAmount: { type: String, required: true },
    billType: { type: String, required: true, default: "hospital" },
    invoiceNumber: { type: String, required: true, default: "123" }
}, { versionKey: false });
//var paidBillModel = mongo.model('paid_bills', billSchema, 'paid_bills');
var paidBillSchema = new Schema({
   "patientName": { type: String, required: true },
  "proposedBillAmount": { type: String, required: true },
  "billSubmissionDate": { type: String, required: true },
  "passedBillAmount": { type: String, required: true },
  "billPassDate": { type: String, required: true },
  "chargeAmount": { type: String, required: true },
  "chargeStatus": { type: String, required: true, default: "pending" },
  "chargeRecieved": { type: String, required: true, default: "1000" },
  "remainingChargesAmount": { type: String, required: true, default: "900" },
  "chargeRecievedDate": { type: String, required: true, default: "11-12-2026" },
  "paidToJBLAmount": { type: String, required: true, default: "570" },
  "paidAmountToJBL": { type: String, required: true, default: "500" },
  "createdDate": { type: String, required: true, default: "17-12-2026" }
}, { versionKey: false });
var paidBillModel = mongo.model('pass-bill', paidBillSchema, 'pass-bill');
app.post("/api/billsInsert", function (req, res) {
    var mod = new billModel(req.body);
    if (req.body) {
        mod.save(function (err, data) {
            if (err) {
                res.send(err);
            } else {
                res.send({ data: "Record has been Inserted..!!" });
            }
        });
    }
});
app.post("/api/paidBillsInsert", function (req, res) {
    var mod = new paidBillModel(req.body);
    if (req.body) {
        mod.save(function (err, data) {
            if (err) {
                res.send(err);
            } else {
                res.send({ data: "Record has been Inserted..!!" });
            }
        });
    }
});
app.patch("/api/billsUpdate", function (req, res) {
    const id = req.body._id || req.params._id;
    if (!id) {
        return res.status(400).send({ error: "Missing id" });
    }
    // prepare update object (avoid changing _id)
    const update = Object.assign({}, req.body);
    delete update._id;
    delete update.id;

    billModel.findByIdAndUpdate(id, update, { new: true, runValidators: true }, function (err, data) {
        if (err) {
            return res.status(500).send(err);
        }
        if (!data) {
            return res.status(404).send({ error: "Record not found" });
        }
        return res.send({ message: "Record has been Updated..!!", updated: data });
    });
});

// const deleteManyBills = async (invoiceNumber) => {
//     try {
//         const result = await billModel.deleteMany({ "invoiceNumber": '23385' });
//         return result;
//     } catch (error) {
//         throw error;
//     }
// };
// deleteManyBills('23385');



app.delete("/api/billsDelete/:id", function (req, res) {
    const id = req.params.id;
    //billModel.deleteMany({"invoiceNumber": "23385"});
    if (!id) {
        return res.status(400).send({ error: "Missing id" });
    }

    billModel.findByIdAndDelete(id, function (err, data) {
        if (err) {
            return res.status(500).send(err);
        }
        if (!data) {
            return res.status(404).send({ error: "Record not found" });
        }
        return res.send({ message: "Record has been Deleted..!!", deleted: data });
    });
});

app.get("/api/getBills", function (req, res) {
    billModel.find({}, function (err, data) {
        if (err) {
            res.send(err);
        } else {
            data.sort(function(a,b){
            // Turn your strings into dates, and then subtract them
            // to get a value that is either negative, positive, or zero.
            return new Date(b.billDate) - new Date(a.billDate);
            });
            res.send(data);
        }
    });
});
app.get("/api/getPassBills", function (req, res) {
    paidBillModel.find({}, function (err, data) {
        if (err) {
            res.send(err);
        } else {
            
            res.send(data);
        }
    });
});
app.patch("/api/updatePassBill",function(req,res){
    var ObjectId = require('mongodb').ObjectId; 
    var id = req.body._id || req.params._id;       
    var o_id = new ObjectId(id);
   
    paidBillModel.findByIdAndUpdate(o_id, {
        _id: o_id,
        patientName: req.body.patientName,
        proposedBillAmount: req.body.proposedBillAmount,
        billSubmissionDate: req.body.billSubmissionDate,
        passedBillAmount: req.body.passedBillAmount,
        billPassDate: req.body.billPassDate,
        chargeAmount: req.body.chargeAmount,
        chargeRecieved: req.body.chargeRecieved,
        chargeStatus: req.body.chargeAmount == req.body.chargeRecieved ? 'Paid' : 'Pending',
        chargeRecievedDate: req.body.chargeRecievedDate,
        paidToJBLAmount: req.body.paidToJBLAmount,
        remainingToBePaid: req.body.remainingToBePaid,
        createdDate: req.body.createdDate
    }, { new: true }, function(err,data) {
        if (err) {
            res.send(err);
        } else {
            res.send({data:"Record has been Updated..!!"});
        }
    });
});
app.delete("/api/deletePassBill/:id", function (req, res) {
    const id = req.params.id;
    if (!id) {
        return res.status(400).send({ error: "Missing id" });
    }

    paidBillModel.findByIdAndDelete(id, function (err, data) {
        if (err) {
            return res.status(500).send(err);
        }
        if (!data) {
            return res.status(404).send({ error: "Record not found" });
        }
        return res.send({ message: "Record has been Deleted..!!", deleted: data });
    });
});
app.patch("/api/updateBacklog",function(req,res){
    feesModel.findByIdAndUpdate(req.body.id, { 
        _id: req.body.id,
        studentName: req.body.studentName,
        amount: req.body.amount,
        paidTo: req.body.paidTo,
        paidBy: req.body.paidBy,
        paidOn : req.body.paidOn,
        transactionMode: req.body.transactionMode,
        comment:req.body.comment
},
    function(err,data) {
    if (err) {
    res.send(err);
    }else{
    res.send({data:"Record has been Updated..!!"});
    }});
})
var port = process.env.PORT || 8082;
app.listen(port, function () {
    console.log('Example app listening on port 8082!')
})