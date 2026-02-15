document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lenis for Smooth Scrolling
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
        infinite: false,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    // Three.js Hero Background
    const canvas = document.querySelector('#hero-canvas');
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Create a 3D Mesh (Animated Blob/Mesh)
    const geometry = new THREE.IcosahedronGeometry(2, 64);
    const material = new THREE.MeshPhysicalMaterial({
        color: 0x3b82f6,
        metalness: 0.1,
        roughness: 0.2,
        transmission: 0.5,
        thickness: 0.5,
        wireframe: true,
        transparent: true,
        opacity: 0.4,
    });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    // Add Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x3b82f6, 5);
    pointLight1.position.set(5, 5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x8b5cf6, 5);
    pointLight2.position.set(-5, -5, 5);
    scene.add(pointLight2);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1);
    mainLight.position.set(0, 10, 10);
    scene.add(mainLight);

    camera.position.z = 5;

    // Displacement Effect (Simulated)
    const originalPositions = geometry.attributes.position.array.slice();

    // Mouse Interaction for Three.js
    let mouseX = 0;
    let mouseY = 0;
    window.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    // Animation Loop
    const animate = (time) => {
        requestAnimationFrame(animate);

        const positionAttribute = geometry.attributes.position;
        for (let i = 0; i < positionAttribute.count; i++) {
            const x = originalPositions[i * 3];
            const y = originalPositions[i * 3 + 1];
            const z = originalPositions[i * 3 + 2];

            const noise = Math.sin(x * 2 + time * 0.001) * 0.1 +
                Math.cos(y * 2 + time * 0.001) * 0.1 +
                Math.sin(z * 2 + time * 0.001) * 0.1;

            positionAttribute.setXYZ(i, x + noise, y + noise, z + noise);
        }
        positionAttribute.needsUpdate = true;

        mesh.rotation.x += 0.002;
        mesh.rotation.y += 0.003;

        // Subtle tilt based on mouse
        mesh.position.x += (mouseX * 0.5 - mesh.position.x) * 0.05;
        mesh.position.y += (-mouseY * 0.5 - mesh.position.y) * 0.05;

        renderer.render(scene, camera);
    };
    animate();

    // Handle Resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // GSAP Animations
    gsap.registerPlugin(ScrollTrigger);

    // Reveal animations
    const revealItems = document.querySelectorAll('[data-gsap="reveal"]');
    revealItems.forEach(item => {
        gsap.from(item, {
            y: 50,
            opacity: 0,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: {
                trigger: item,
                start: "top 85%",
            }
        });
    });

    const staggerItems = document.querySelectorAll('[data-gsap="reveal-stagger"]');
    staggerItems.forEach(item => {
        const text = item.innerText;
        item.innerHTML = '';
        text.split(' ').forEach(word => {
            const span = document.createElement('span');
            span.style.display = 'inline-block';
            span.innerHTML = word + '&nbsp;';
            item.appendChild(span);
        });

        gsap.from(item.querySelectorAll('span'), {
            y: 30,
            opacity: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: {
                trigger: item,
                start: "top 85%",
            }
        });
    });

    // Skill Bar Animation
    const skillBars = document.querySelectorAll('.skill-progress');
    skillBars.forEach(bar => {
        gsap.to(bar, {
            width: bar.getAttribute('data-progress'),
            duration: 1.5,
            ease: "power3.out",
            scrollTrigger: {
                trigger: bar,
                start: "top 90%",
            }
        });
    });

    // Custom Cursor Logic
    const cursor = document.querySelector('.cursor');
    const follower = document.querySelector('.cursor-follower');

    window.addEventListener('mousemove', (e) => {
        gsap.to(cursor, {
            x: e.clientX,
            y: e.clientY,
            duration: 0.1
        });
        gsap.to(follower, {
            x: e.clientX,
            y: e.clientY,
            duration: 0.3
        });
    });

    // Hover effects for cursor
    const links = document.querySelectorAll('a, button, .glass-card');
    links.forEach(link => {
        link.addEventListener('mouseenter', () => {
            follower.style.width = '80px';
            follower.style.height = '80px';
            follower.style.background = 'rgba(59, 130, 246, 0.1)';
        });
        link.addEventListener('mouseleave', () => {
            follower.style.width = '40px';
            follower.style.height = '40px';
            follower.style.background = 'none';
        });
    });

    // Theme Toggle
    const themeBtn = document.querySelector('#theme-toggle');
    themeBtn.addEventListener('click', () => {
        document.body.classList.toggle('light-mode');
        // Update Three.js mesh color based on theme
        if (document.body.classList.contains('light-mode')) {
            mesh.material.color.setHex(0x2563eb);
        } else {
            mesh.material.color.setHex(0x3b82f6);
        }
    });

    // Card Tilt Effect (Simple version)
    const cards = document.querySelectorAll('[data-tilt]');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg)`;
        });
    });
});
