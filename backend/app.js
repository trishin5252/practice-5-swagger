const express = require('express');
const { nanoid } = require('nanoid');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');

const app = express();
const port = 3000;

// Начальные данные - продукты
let products = [
    { id: nanoid(6), name: 'Ноутбук ASUS', category: 'Электроника', description: 'Мощный ноутбук для работы', price: 55000, quantity: 15 },
    { id: nanoid(6), name: 'Мышь Logitech', category: 'Аксессуары', description: 'Беспроводная мышь', price: 1500, quantity: 50 },
    { id: nanoid(6), name: 'Клавиатура Razer', category: 'Аксессуары', description: 'Механическая клавиатура', price: 8000, quantity: 30 },
    { id: nanoid(6), name: 'Монитор Samsung', category: 'Электроника', description: '27 дюймов, 4K', price: 25000, quantity: 20 },
    { id: nanoid(6), name: 'Наушники Sony', category: 'Аудио', description: 'Шумоподавление', price: 12000, quantity: 40 },
];

// Middleware для парсинга JSON
app.use(express.json());

// Middleware для логирования запросов
app.use((req, res, next) => {
    res.on('finish', () => {
        console.log(`[${new Date().toISOString()}][${req.method}] ${res.statusCode} ${req.path}`);
        if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
            console.log('Body:', req.body);
        }
    });
    next();
});

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Функция-помощник для получения продукта из списка
function findProductOr404(id, res) {
    const product = products.find(p => p.id === id);
    if (!product) {
        res.status(404).json({ error: "Product not found" });
        return null;
    }
    return product;
}

// ===== CRUD ОПЕРАЦИИ ДЛЯ ПРОДУКТОВ =====

// POST /api/products - Создание нового продукта
app.post("/api/products", (req, res) => {
    const { name, category, description, price, quantity } = req.body;
    
    // Валидация
    if (!name || !price) {
        return res.status(400).json({ error: "Name and price are required" });
    }
    
    const newProduct = {
        id: nanoid(6),
        name: name.trim(),
        category: category || 'Без категории',
        description: description || '',
        price: Number(price),
        quantity: Number(quantity) || 0
    };
    
    products.push(newProduct);
    res.status(201).json(newProduct);
});

// GET /api/products - Получение списка всех продуктов
app.get("/api/products", (req, res) => {
    res.json(products);
});

// GET /api/products/:id - Получение продукта по ID
app.get("/api/products/:id", (req, res) => {
    const id = req.params.id;
    const product = findProductOr404(id, res);
    if (!product) return;
    res.json(product);
});

// PATCH /api/products/:id - Обновление продукта
app.patch("/api/products/:id", (req, res) => {
    const id = req.params.id;
    const product = findProductOr404(id, res);
    if (!product) return;
    
    // Нельзя PATCH без полей
    if (req.body?.name === undefined && 
        req.body?.category === undefined && 
        req.body?.description === undefined && 
        req.body?.price === undefined && 
        req.body?.quantity === undefined) {
        return res.status(400).json({ error: "Nothing to update" });
    }
    
    const { name, category, description, price, quantity } = req.body;
    
    if (name !== undefined) product.name = name.trim();
    if (category !== undefined) product.category = category;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = Number(price);
    if (quantity !== undefined) product.quantity = Number(quantity);
    
    res.json(product);
});

// DELETE /api/products/:id - Удаление продукта
app.delete("/api/products/:id", (req, res) => {
    const id = req.params.id;
    const exists = products.some((p) => p.id === id);
    if (!exists) return res.status(404).json({ error: "Product not found" });
    
    products = products.filter((p) => p.id !== id);
    res.status(204).send();
});

// 404 для всех остальных маршрутов
app.use((req, res) => {
    res.status(404).json({ error: "Not found" });
});

// Глобальный обработчик ошибок
app.use((err, req, res, next) => {
    console.error("Unhandled error:", err);
    res.status(500).json({ error: "Internal server error" });
});

// Запуск сервера
app.listen(port, () => {
    console.log(`Сервер запущен на http://localhost:${port}`);
    console.log(`Swagger UI доступен по адресу http://localhost:${port}/api-docs`);
});