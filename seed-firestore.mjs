import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs, doc, setDoc, deleteDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC8aGuwjGwb4cuZZbmprtGzHsJYdJsd6oY",
  authDomain: "nexdv-solutions.firebaseapp.com",
  projectId: "nexdv-solutions",
  storageBucket: "nexdv-solutions.firebasestorage.app",
  messagingSenderId: "625482251535",
  appId: "1:625482251535:web:5faf36af5ffe20fd57127a",
  measurementId: "G-GFTW7YN03B"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const initialApps = [
  {
    title: "Rupix PRO V2.4",
    type: "pc",
    version: "2.4",
    short_description: "Ultimate POS and Retail Inventory Management system for modern enterprises.",
    image_url: "https://i.ibb.co/ZR9wZXvC/f3e390d55185.png",
    description: JSON.stringify({
      category: "Retail Management & POS",
      description: "Every component of Rupix PRO V2.4 is designed for absolute reliability and speed in high-volume retail environments. Built with a robust local SQLite engine ensuring your business continues running at full speed without needing an internet connection.",
      features_subtitle: "Next-Generation POS Suite",
      features: [
        { title: "Advanced Analytics", desc: "AI-driven inventory rotation and stock-out prediction engines." },
        { title: "Military Security", desc: "Triple-layer encryption protocols for your financial metrics." },
        { title: "100% Offline Reliability", desc: "Built with local SQLite engine." },
        { title: "Hardware Integration", desc: "Plug-and-play support for thermal receipt printers, cash drawers, and barcode scanners." }
      ],
      system_requirements: ["Windows 10 / 11 64-bit", "4GB+ RAM", "SQLite Engine"],
      included_app: {
        title: "Rupix Mobile App",
        desc: "Manage your store operations, check inventory, and monitor daily sales directly from your pocket.",
        features: ["Seamless PC to Mobile Sync", "Live Dashboard & Revenue Tracking", "Remote Administrative Overrides"],
        logo_url: "assets/rupix_mobile.png"
      },
      download_link: "https://drive.google.com/file/d/1_7tKufWgbWckQP6_BQmJBszEzKk0q433/view?usp=drive_link",
      order_index: 0,
      is_live: true,
      category: "Retail Management & POS"
    }),
    created_at: new Date().toISOString(),
    screenshots: [
      "https://i.ibb.co/ZR9wZXvC/f3e390d55185.png",
      "https://i.ibb.co/b5xbxyg9/6cf5198baa2e.png",
      "https://i.ibb.co/g2bcBkW/a94036cce8a9.png",
      "https://i.ibb.co/3YB6mtHw/d5822d6d09c3.png",
      "https://i.ibb.co/Fb6R6ZSR/230440dc38d5.png",
      "https://i.ibb.co/M53Hk4Ng/2e8a9e5af18f.png"
    ]
  },
  {
    title: "B Corder Mobile",
    type: "mobile",
    version: "1.0",
    short_description: "Transform your Android device into a high-speed, professional barcode scanner.",
    image_url: "assets/bcorder_logo.png",
    description: JSON.stringify({
      category: "Hardware Utility",
      description: "Transform your Android device into a high-speed, professional barcode scanner. Connects seamlessly directly to your PC, eliminating the need for expensive dedicated scanner hardware.",
      special_note: "Includes the required PC Suite software completely free.",
      features: ["Zero-Latency Scan", "Wireless PC Sync", "Inventory Ready"],
      is_live: true,
      download_link: "javascript:void(0)",
      order_index: 1,
      category: "Hardware Utility"
    }),
    created_at: new Date().toISOString(),
    screenshots: ["assets/bcorder_1.png"]
  },
  {
    title: "DYC App",
    type: "mobile",
    version: "1.0",
    short_description: "A comprehensive mobile application tailored for streamlined service management.",
    image_url: "assets/dyc_logo.png",
    description: JSON.stringify({
      category: "Service & Operations",
      description: "A comprehensive mobile application tailored for streamlined service management and client interactions. Keep your workflow strictly professional and highly responsive.",
      special_note: "",
      features: ["Service Management", "Client Database", "Real-time Updates"],
      is_live: true,
      download_link: "https://play.google.com/store/apps/details?id=com.dyc.lk",
      order_index: 2,
      category: "Service & Operations"
    }),
    created_at: new Date().toISOString(),
    screenshots: [
      "assets/For Apps/DYC/dyc_1.png",
      "assets/For Apps/DYC/dyc_2.png"
    ]
  },
  {
    title: "HelpMate App",
    type: "mobile",
    version: "1.0",
    short_description: "Your ultimate digital assistant for emergency and first-aid situations.",
    image_url: "assets/helpmate.png",
    description: JSON.stringify({
      category: "Emergency Utility",
      description: "Your ultimate digital assistant for emergency and first-aid situations. Featuring integrated access to emergency services, first-aid tutorials, and quick communication tools.",
      special_note: "",
      features: ["SOS Integration", "First-Aid Guide", "Location Sharing"],
      is_live: true,
      download_link: "https://play.google.com/store/apps/details?id=com.helpmate.lk",
      order_index: 3,
      category: "Emergency Utility"
    }),
    created_at: new Date().toISOString(),
    screenshots: [
      "assets/For Apps/Helpmate/WhatsApp Image 2026-04-22 at 5.21.27 PM (1).jpeg",
      "assets/For Apps/Helpmate/WhatsApp Image 2026-04-22 at 5.21.27 PM.jpeg"
    ]
  },
  {
    title: "Riya Mithuru V4",
    type: "mobile",
    version: "4.0",
    short_description: "The definitive assistant for drivers.",
    image_url: "assets/riya_logo.png",
    description: JSON.stringify({
      category: "Automotive",
      description: "The definitive assistant for drivers. From road rules and quiz modules for learner drivers to advanced utility features, this app is the complete automotive companion.",
      special_note: "",
      features: ["Road Rules Guide", "Learner Quizzes", "Vehicle Utility"],
      is_live: true,
      download_link: "https://play.google.com/store/apps/details?id=com.riyamithuru",
      order_index: 4,
      category: "Automotive"
    }),
    created_at: new Date().toISOString(),
    screenshots: [
      "assets/For Apps/Riya Mithuru/Screenshot_2026-06-18-12-29-51-559_com.riyamithuru.jpg",
      "assets/For Apps/Riya Mithuru/Screenshot_2026-06-18-12-43-00-255_com.riyamithuru.jpg"
    ]
  },
  {
    title: "Tiffie",
    type: "mobile",
    version: "1.0",
    short_description: "A beautifully designed, premium utility app.",
    image_url: "assets/tiffie_logo.png",
    description: JSON.stringify({
      category: "Lifestyle",
      description: "A beautifully designed, premium utility app that enhances your daily interactions. Built on ultra-fast architecture ensuring an unparalleled user experience.",
      special_note: "",
      features: ["Fluid Interface", "Dark Mode", "Fast Performance"],
      is_live: true,
      download_link: "javascript:void(0)",
      order_index: 5,
      category: "Lifestyle"
    }),
    created_at: new Date().toISOString(),
    screenshots: ["assets/tiffie.png"]
  },
  {
    title: "Rupix Mobile",
    type: "mobile",
    version: "1.0",
    short_description: "The mobile companion for your Rupix PRO V2.4 suite.",
    image_url: "assets/rupix_mobile.png",
    description: JSON.stringify({
      category: "Retail Utility",
      description: "The mobile companion for your Rupix PRO V2.4 suite. Monitor inventory, track sales, and manage your entire business securely on the go.",
      special_note: "",
      features: ["Real-time Analytics", "Remote Inventory", "Secure Link"],
      is_live: true,
      download_link: "pc.html",
      order_index: 6,
      category: "Retail Utility"
    }),
    created_at: new Date().toISOString(),
    screenshots: [
      "assets/For Apps/Rupix App/Screenshot_2026-07-06-22-05-02-245_com.rupixpro.jpg",
      "assets/For Apps/Rupix App/Screenshot_2026-07-06-22-05-24-330_com.rupixpro.jpg"
    ]
  }
];

async function seed() {
  console.log("Checking existing Firestore software collection...");
  const softRef = collection(db, "software");
  const existingDocs = await getDocs(softRef);
  
  if (!existingDocs.empty) {
    console.log(`Found ${existingDocs.size} existing items in Firestore.`);
  }

  console.log("Seeding apps into Firestore...");
  for (const item of initialApps) {
    const { screenshots, ...appData } = item;
    const docRef = await addDoc(softRef, appData);
    console.log(`✓ Added [${item.title}] with ID: ${docRef.id}`);

    if (screenshots && screenshots.length > 0) {
      const screenRef = collection(db, "screenshots");
      for (const sUrl of screenshots) {
        await addDoc(screenRef, {
          software_id: docRef.id,
          image_url: sUrl,
          created_at: new Date().toISOString()
        });
        console.log(`   + Screenshot added: ${sUrl}`);
      }
    }
  }

  console.log("\n✅ Seeding complete! All apps and screenshots successfully migrated to Firestore.");
}

seed().catch(err => {
  console.error("Error during Firestore seeding:", err);
});
