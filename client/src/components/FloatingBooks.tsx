import { motion } from "framer-motion";

const books = [
    { title: "ATOMIC\nHABITS", color: "#e5a34b", rotate: -12 },
    { title: "THE\nALCHEMIST", color: "#326b65", rotate: 8 },
    { title: "DEEP\nWORK", color: "#bd6559", rotate: -5 },
    { title: "IKIGAI", color: "#526c9b", rotate: 13 },
    { title: "THINK\nAGAIN", color: "#9875a5", rotate: -9 },
];

export default function FloatingBooks() {
    return (
        <div className="floating-books-scene" aria-hidden="true">
            {books.map((book, index) => (
                <motion.div
                    key={book.title}
                    className="floating-book"
                    style={{
                        backgroundColor: book.color,
                        rotate: book.rotate,
                    }}
                    animate={{
                        y: [0, -18, 0],
                        rotate: [book.rotate, book.rotate + 5, book.rotate],
                    }}
                    transition={{
                        duration: 3 + index * 0.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: index * 0.25,
                    }}
                >
                    <div className="book-spine" />
                    <span>{book.title}</span>
                    <small>THE ART OF READING</small>
                </motion.div>
            ))}
        </div>
    );
}