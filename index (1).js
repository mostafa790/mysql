const express = require("express");
const mysql = require("mysql2/promise");

const app = express();
app.use(express.json());

const port = 3000;
const DB_NAME = "retail_store";
const dbConfig = {
    host: "localhost",
    user: "root",
    password: "",
};

let pool;

const initDB = async () => {
    const connection = await mysql.createConnection(dbConfig);
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${DB_NAME}`);
    await connection.end();

    pool = mysql.createPool({
        ...dbConfig,
        database: DB_NAME,
        waitForConnections: true,
        connectionLimit: 10,
    });

    await pool.query(`
        CREATE TABLE IF NOT EXISTS Suppliers (
            SupplierID INT AUTO_INCREMENT PRIMARY KEY,
            SupplierName TEXT,
            ContactNumber TEXT
        )
    `);

    await pool.query(`
        CREATE TABLE IF NOT EXISTS Products (
            ProductID INT AUTO_INCREMENT PRIMARY KEY,
            ProductName TEXT,
            Price DECIMAL(10, 2),
            StockQuantity INT,
            SupplierID INT,
            FOREIGN KEY (SupplierID) REFERENCES Suppliers(SupplierID) ON DELETE SET NULL
        )
    `);

    await pool.query(`
        CREATE TABLE IF NOT EXISTS Sales (
            SaleID INT AUTO_INCREMENT PRIMARY KEY,
            ProductID INT,
            QuantitySold INT,
            SaleDate DATE,
            FOREIGN KEY (ProductID) REFERENCES Products(ProductID) ON DELETE CASCADE
        )
    `);
};

app.post("/products", async (req, res) => {
    try {
        const { ProductName, Price, StockQuantity, SupplierID } = req.body;
        const [result] = await pool.query(
            "INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?)",
            [ProductName, Price, StockQuantity, SupplierID]
        );
        return res.status(201).json({ message: "Product created successfully.", ProductID: result.insertId });
    } catch (error) {
        return res.status(500).json({ message: "Error creating product.", error: error.message });
    }
});

app.get("/products", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM Products");
        return res.status(200).json(rows);
    } catch (error) {
        return res.status(500).json({ message: "Error getting products.", error: error.message });
    }
});

app.patch("/products/bread/price", async (req, res) => {
    try {
        const [result] = await pool.query("UPDATE Products SET Price = 25.00 WHERE ProductName = 'Bread'");
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Product Bread not found." });
        }
        return res.status(200).json({ message: "Bread price updated to 25.00 successfully." });
    } catch (error) {
        return res.status(500).json({ message: "Error updating Bread price.", error: error.message });
    }
});

app.delete("/products/eggs", async (req, res) => {
    try {
        const [result] = await pool.query("DELETE FROM Products WHERE ProductName = 'Eggs'");
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Product Eggs not found." });
        }
        return res.status(200).json({ message: "Product Eggs deleted successfully." });
    } catch (error) {
        return res.status(500).json({ message: "Error deleting Eggs.", error: error.message });
    }
});

app.get("/products/:id", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM Products WHERE ProductID = ?", [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ message: "Product not found." });
        }
        return res.status(200).json(rows[0]);
    } catch (error) {
        return res.status(500).json({ message: "Error getting product.", error: error.message });
    }
});

app.put("/products/:id", async (req, res) => {
    try {
        const { ProductName, Price, StockQuantity, SupplierID } = req.body;
        const [result] = await pool.query(
            "UPDATE Products SET ProductName = ?, Price = ?, StockQuantity = ?, SupplierID = ? WHERE ProductID = ?",
            [ProductName, Price, StockQuantity, SupplierID, req.params.id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Product not found." });
        }
        return res.status(200).json({ message: "Product updated successfully." });
    } catch (error) {
        return res.status(500).json({ message: "Error updating product.", error: error.message });
    }
});

app.delete("/products/:id", async (req, res) => {
    try {
        const [result] = await pool.query("DELETE FROM Products WHERE ProductID = ?", [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Product not found." });
        }
        return res.status(200).json({ message: "Product deleted successfully." });
    } catch (error) {
        return res.status(500).json({ message: "Error deleting product.", error: error.message });
    }
});

app.post("/suppliers", async (req, res) => {
    try {
        const { SupplierName, ContactNumber } = req.body;
        const [result] = await pool.query(
            "INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?)",
            [SupplierName, ContactNumber]
        );
        return res.status(201).json({ message: "Supplier created successfully.", SupplierID: result.insertId });
    } catch (error) {
        return res.status(500).json({ message: "Error creating supplier.", error: error.message });
    }
});

app.get("/suppliers", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM Suppliers");
        return res.status(200).json(rows);
    } catch (error) {
        return res.status(500).json({ message: "Error getting suppliers.", error: error.message });
    }
});

app.put("/suppliers/:id", async (req, res) => {
    try {
        const { SupplierName, ContactNumber } = req.body;
        const [result] = await pool.query(
            "UPDATE Suppliers SET SupplierName = ?, ContactNumber = ? WHERE SupplierID = ?",
            [SupplierName, ContactNumber, req.params.id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Supplier not found." });
        }
        return res.status(200).json({ message: "Supplier updated successfully." });
    } catch (error) {
        return res.status(500).json({ message: "Error updating supplier.", error: error.message });
    }
});

app.delete("/suppliers/:id", async (req, res) => {
    try {
        const [result] = await pool.query("DELETE FROM Suppliers WHERE SupplierID = ?", [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Supplier not found." });
        }
        return res.status(200).json({ message: "Supplier deleted successfully." });
    } catch (error) {
        return res.status(500).json({ message: "Error deleting supplier.", error: error.message });
    }
});

app.post("/sales", async (req, res) => {
    try {
        const { ProductID, QuantitySold, SaleDate } = req.body;
        const [product] = await pool.query("SELECT ProductID FROM Products WHERE ProductID = ?", [ProductID]);
        if (product.length === 0) {
            return res.status(404).json({ message: "Product not found." });
        }
        const [result] = await pool.query(
            "INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (?, ?, ?)",
            [ProductID, QuantitySold, SaleDate]
        );
        return res.status(201).json({ message: "Sale recorded successfully.", SaleID: result.insertId });
    } catch (error) {
        return res.status(500).json({ message: "Error recording sale.", error: error.message });
    }
});

app.get("/sales", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM Sales");
        return res.status(200).json(rows);
    } catch (error) {
        return res.status(500).json({ message: "Error getting sales.", error: error.message });
    }
});

app.get("/sales/product/:productId", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM Sales WHERE ProductID = ?", [req.params.productId]);
        if (rows.length === 0) {
            return res.status(404).json({ message: "No sales found for this product." });
        }
        return res.status(200).json(rows);
    } catch (error) {
        return res.status(500).json({ message: "Error getting product sales.", error: error.message });
    }
});

app.patch("/alter/products/add-category", async (req, res) => {
    try {
        await pool.query("ALTER TABLE Products ADD COLUMN Category VARCHAR(100)");
        return res.status(200).json({ message: "Category column added to Products." });
    } catch (error) {
        return res.status(400).json({ message: "Error adding Category column.", error: error.message });
    }
});

app.patch("/alter/products/remove-category", async (req, res) => {
    try {
        await pool.query("ALTER TABLE Products DROP COLUMN Category");
        return res.status(200).json({ message: "Category column removed from Products." });
    } catch (error) {
        return res.status(400).json({ message: "Error removing Category column.", error: error.message });
    }
});

app.patch("/alter/suppliers/contact-number", async (req, res) => {
    try {
        await pool.query("ALTER TABLE Suppliers MODIFY ContactNumber VARCHAR(15)");
        return res.status(200).json({ message: "ContactNumber changed to VARCHAR(15)." });
    } catch (error) {
        return res.status(400).json({ message: "Error changing ContactNumber.", error: error.message });
    }
});

app.patch("/alter/products/product-name-not-null", async (req, res) => {
    try {
        await pool.query("ALTER TABLE Products MODIFY ProductName TEXT NOT NULL");
        return res.status(200).json({ message: "NOT NULL constraint added to ProductName." });
    } catch (error) {
        return res.status(400).json({ message: "Error adding NOT NULL to ProductName.", error: error.message });
    }
});

app.post("/seed", async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const [supplier] = await connection.query(
            "INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?)",
            ["FreshFoods", "01001234567"]
        );
        const supplierId = supplier.insertId;

        const [milk] = await connection.query(
            "INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?)",
            ["Milk", 15.0, 50, supplierId]
        );
        await connection.query(
            "INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?), (?, ?, ?, ?)",
            ["Bread", 10.0, 30, supplierId, "Eggs", 20.0, 40, supplierId]
        );

        await connection.query(
            "INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (?, ?, ?)",
            [milk.insertId, 2, "2025-05-20"]
        );

        await connection.commit();
        return res.status(201).json({ message: "Data inserted successfully." });
    } catch (error) {
        await connection.rollback();
        return res.status(500).json({ message: "Error inserting data.", error: error.message });
    } finally {
        connection.release();
    }
});

app.get("/reports/total-sold", async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT p.ProductID, p.ProductName, COALESCE(SUM(s.QuantitySold), 0) AS TotalSold
            FROM Products p
            LEFT JOIN Sales s ON p.ProductID = s.ProductID
            GROUP BY p.ProductID, p.ProductName
        `);
        return res.status(200).json(rows);
    } catch (error) {
        return res.status(500).json({ message: "Error getting report.", error: error.message });
    }
});

app.get("/reports/highest-stock", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM Products ORDER BY StockQuantity DESC LIMIT 1");
        if (rows.length === 0) {
            return res.status(404).json({ message: "No products found." });
        }
        return res.status(200).json(rows[0]);
    } catch (error) {
        return res.status(500).json({ message: "Error getting report.", error: error.message });
    }
});

app.get("/reports/suppliers-start-with-f", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM Suppliers WHERE SupplierName LIKE 'F%'");
        return res.status(200).json(rows);
    } catch (error) {
        return res.status(500).json({ message: "Error getting report.", error: error.message });
    }
});

app.get("/reports/never-sold", async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT p.*
            FROM Products p
            LEFT JOIN Sales s ON p.ProductID = s.ProductID
            WHERE s.SaleID IS NULL
        `);
        return res.status(200).json(rows);
    } catch (error) {
        return res.status(500).json({ message: "Error getting report.", error: error.message });
    }
});

app.get("/reports/sales-details", async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT p.ProductName, s.QuantitySold, s.SaleDate
            FROM Sales s
            INNER JOIN Products p ON s.ProductID = p.ProductID
        `);
        return res.status(200).json(rows);
    } catch (error) {
        return res.status(500).json({ message: "Error getting report.", error: error.message });
    }
});

initDB()
    .then(() => {
        app.listen(port, () => {
            console.log(`Server is running on port ${port}`);
        });
    })
    .catch((error) => {
        console.log("Database connection failed:", error.message);
    });
