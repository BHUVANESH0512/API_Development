
const fs = require('fs/promises');
const path = require('path');

const customersFilePath = path.join(
    __dirname,
    '../../Sample_Data.json'
);

async function getAllCustomers() {
    const fileData = await fs.readFile(
        customersFilePath,
        'utf-8'
    );

    const customers = JSON.parse(fileData);

    return customers;
}

async function getCustomerById(customerId) {
    const customers = await getAllCustomers();
    const customer = customers.find(
        (item) => item.customerId === customerId
    );
    return customer;
}

async function createCustomer(customerData) {

    const customers = await getAllCustomers();

    // Check for duplicate email
    const existingCustomer = customers.find(
        (customer) =>
            customer.email.toLowerCase() === customerData.email.toLowerCase()
    );

    if (existingCustomer) {
        const error = new Error('Email already registered');
        error.statusCode = 409;
        throw error;
    }

    // Generate the next customer ID
    const lastCustomerNumber = customers.reduce((max, customer) => {
        const number = Number(customer.customerId.replace('CUS', ''));
        return Math.max(max, number);
    }, 1000);

    // Generate the next account ID
    const lastAccountNumber = customers.reduce((max, customer) => {
        const number = Number(customer.accountId.replace('AC', ''));
        return Math.max(max, number);
    }, 100000);

    const newCustomer = {
        customerId: `CUS${lastCustomerNumber + 1}`,
        name: customerData.name,
        email: customerData.email,
        accountId: `AC${lastAccountNumber + 1}`,
        bankName: customerData.bankName,
        Current_Balance: 0

    };
    //Add the new customer

    customers.push(newCustomer)

    //save

    await fs.writeFile(
        customersFilePath,
        JSON.stringify(customers, null, 2),
        'utf-8'
    );
    return newCustomer;
}

module.exports = {
    getAllCustomers, getCustomerById, createCustomer
};
