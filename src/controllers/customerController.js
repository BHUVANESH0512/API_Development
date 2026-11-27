
const customerService = require('../services/customerService');

async function getCustomers(req, res, next) {
    try {
        const customers = await customerService.getAllCustomers();

        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        if (
            !Number.isInteger(page) ||
            !Number.isInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid pagination parameters'
            });
        }

        const totalCustomers = customers.length;

        const startIndex = (page - 1) * limit;

        const paginatedCustomers = customers.slice(
            startIndex,
            startIndex + limit
        );
        res.setHeader('Cache-Control', 'no-store')
        res.setHeader('X-Request-ID', 'banking-api-customer')
        return res.status(200).json({
            success: true,
            data: paginatedCustomers,
            pagination: {
                total: totalCustomers,
                page: page,
                limit: limit,
                totalPages: Math.ceil(totalCustomers / limit)
            }
        });

    } catch (error) {
        next(error);
    }
}

async function getCustomerById(req, res, next) {

    try {

        const customerId = req.params.customerId;

        if (!/^CUS\d{4}$/.test(customerId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid customer ID format'
            });
        }

        const customer = await customerService.getCustomerById(customerId);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            });
        }

        res.setHeader('Cache-Control', 'no-store');

        return res.status(200).json({
            success: true,
            data: customer
        });

    } catch (error) {
        next(error);
    }
}


async function createCustomer(req, res, next) {

    try {

        if (!req.body || typeof req.body !== 'object') {
            return res.status(400).json({
                success: false,
                message: 'Request body must be JSON'
            });
        }

        const { name, email, bankName } = req.body;

        // Validate required fields
        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof bankName !== 'string' ||
            !name.trim() ||
            !email.trim() ||
            !bankName.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Name, email and bankName are required'
            });
        }

        // Normalize input
        const customerData = {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            bankName: bankName.trim()
        };

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(customerData.email)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email address'
            });
        }

        // Create customer
        const newCustomer = await customerService.createCustomer(customerData);

        return res.status(201).json({
            success: true,
            message: 'Customer created successfully',
            data: newCustomer
        });

    } catch (error) {
        next(error);
    }
}



module.exports = {
    getCustomers, getCustomerById, createCustomer
};
