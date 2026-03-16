const express = require('express');
const bcrypt = require('bcryptjs');
const prisma = require('../prisma');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

router.get('/', async (req, res) => {
    try {
        const passwords = await prisma.password.findMany({
            where: { userId: req.userId },
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                label: true,
                strengthScore: true,
                feedback: true,
                createdAt: true,
            }
        });
        res.json(passwords);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Something went wrong' });
    }
});

router.post('/', async (req, res) => {
    const { label, password, strengthScore, feedback } = req.body;

    if (!label || !password || strengthScore === undefined || !feedback) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    try {
        const passwordHash = await bcrypt.hash(password, 10);

        const entry = await prisma.password.create({
            data: {
                label,
                passwordHash,
                strengthScore,
                feedback,
                userId: req.userId,
            }
        });

        res.status(201).json({
            id: entry.id,
            label: entry.label,
            strengthScore: entry.strengthScore,
            feedback: entry.feedback,
            createdAt: entry.createdAt,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Something went wrong' });
    }
});

router.put('/:id', async (req, res) => {
    const { label } = req.body;
    const { id } = req.params;

    try {
        const existing = await prisma.password.findUnique({ where: { id } });

        if (!existing || existing.userId !== req.userId) {
            return res.status(404).json({ error: 'Record not found' });
        }

        const updated = await prisma.password.update({
            where: { id },
            data: { label },
            select: {
                id: true,
                label: true,
                strengthScore: true,
                feedback: true,
                createdAt: true,
            }
        });

        res.json(updated);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Something went wrong' });
    }
});

router.delete('/:id', async (req, res) => {
    const { id } = req.params;

    try {
        const existing = await prisma.password.findUnique({ where: { id } });

        if (!existing || existing.userId !== req.userId) {
            return res.status(404).json({ error: 'Record not found' });
        }

        await prisma.password.delete({ where: { id } });
        res.json({ message: 'Deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Something went wrong' });
    }
});

module.exports = router;