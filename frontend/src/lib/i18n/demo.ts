// Localized demo content: job templates, the sample CV, the builder's
// sample data and the standalone demo profiles. This is content, not UI
// chrome — it lives apart from dictionaries.ts — but it follows the same
// rule: ES is the source-of-truth shape and every locale of the closed
// set provides the full set (parity is guardrail-tested).
import type { Locale } from "./dictionaries";

export interface JobTemplate {
  name: string;
  text: string;
}

export interface BuilderExperience {
  role: string;
  company: string;
  dates: string;
  location: string;
  bullets: string[];
}

export interface BuilderEducation {
  degree: string;
  institution: string;
  year: string;
  notes: string;
}

export interface BuilderSample {
  fullName: string;
  location: string;
  skills: string[];
  experience: BuilderExperience[];
  education: BuilderEducation[];
}

export interface DemoProfile {
  title: string;
  name: string;
  contactLine: string;
  summary: string;
  experience: string;
  education: string;
  skills: string;
  summaryLine: string;
}

export interface DemoContent {
  jobTemplates: JobTemplate[];
  sampleCvText: string;
  builderSample: BuilderSample;
  profiles: DemoProfile[];
}

const es: DemoContent = {
  jobTemplates: [
    {
      name: "Backend Junior Java (DAM / Spring Boot)",
      text: `Buscamos un Desarrollador Backend Junior Java con conocimientos de Spring Boot, SQL (MySQL o PostgreSQL), APIs REST y Git.
Requisitos:
- Formación en Grado Superior DAM o Ingeniería Informática.
- Experiencia en desarrollo con Java y Spring Boot.
- Manejo de bases de datos relacionales (PostgreSQL / MySQL) y control de versiones con Git.
- Pruebas unitarias con JUnit y contenedorización con Docker.`,
    },
    {
      name: "Mobile Android Junior (DAM / Kotlin)",
      text: `Buscamos Desarrollador Android Junior con conocimientos de Kotlin, Java, Android SDK y SQLite.
Requisitos:
- Grado Superior en DAM.
- Experiencia con Kotlin, consumo de APIs REST y persistencia local (Room o SQLite).
- Valorable experiencia con Firebase y arquitectura MVVM.`,
    },
    {
      name: "Fullstack Junior (DAM/DAW / React / FastAPI)",
      text: `Buscamos un Desarrollador Fullstack Junior con formación en DAM o DAW.
Requisitos:
- Desarrollo frontend con React, TypeScript y Tailwind CSS.
- Desarrollo backend con Python (FastAPI o Django) y bases de datos PostgreSQL.
- Manejo de contenedores con Docker y Git.`,
    },
    {
      name: "Backend Junior / Python (DAM / Docker / AWS)",
      text: `Buscamos un Desarrollador Backend Junior / Python con conocimientos de Java, Spring Boot, APIs REST, SQL y Docker.
Requisitos:
- Formación en DAM, DAW o Ingeniería Informática.
- Experiencia en desarrollo con Python o Java (Spring Boot).
- Manejo de bases de datos relacionales (PostgreSQL o MySQL).
- Conocimientos de Git, Docker y entornos Linux.
- Valorable interés o formación en Cloud (AWS) y Data / Inteligencia Artificial.`,
    },
    {
      name: "Senior Backend (Python / FastAPI / AWS / Redis)",
      text: `Buscamos un Senior Backend Developer con experiencia sólida en Python, FastAPI, Docker, PostgreSQL y AWS.
Requisitos:
- Más de 4 años de experiencia en desarrollo backend con microservicios.
- Dominio de bases de datos relacionales (PostgreSQL) y caching con Redis.
- Experiencia demostrable en despliegues en AWS y automatización de pipelines CI/CD con GitHub Actions.
- Buenas prácticas de arquitectura limpia, testing automatizado (Pytest) y metodologías ágiles (Scrum).`,
    },
    {
      name: "Cajero / Reponedor (Retail - Pepco)",
      text: `Si te encanta el sector retail y estás buscando un lugar en el que desarrollar todo tu potencial, ¡únete al equipo de Pepco!
Estamos en búsqueda de cajeros/as-reponedores/as a jornada parcial para nuestras tiendas.
Tu misión será apoyar la venta diaria ofreciendo una atención excepcional a los clientes en tienda y en caja, reponer productos y cuidar la imagen de la tienda.
¿Qué harás como Cajero/a-reponedor/a?:
- Darás atención al cliente, tanto en sala de ventas como en caja.
- Cuidarás de la imagen de la tienda, garantizando los estándares establecidos.
- Realizarás la reposición de mercancía según los procedimientos establecidos.
- Asegurarás la organización, limpieza y orden de la tienda y el almacén.
¿Qué esperamos de ti?:
- Experiencia en atención al cliente, preferiblemente en tiendas de retail y/o alimentación de al menos 6 meses.
- Buenas habilidades para el trabajo en equipo, orientación al cliente y dinamismo.
- Interés en trabajar a jornada parcial.
- Se valorarán positivamente conocimientos de inglés en atención al cliente.`,
    },
  ],
  sampleCvText: `[DEMO] NOMBRE DE EJEMPLO
nombre.ejemplo@example.com | +34 600 000 000 | Ciudad de ejemplo
--------------------------------------------------

PROFESSIONAL SUMMARY
Senior Software Engineer con más de 7 años de experiencia diseñando arquitecturas escalables en la nube.

WORK EXPERIENCE
Lead Backend Developer | Tech Innovators SL | (2021 - Presente)
  * Lideré la migración de microservicios con FastAPI y PostgreSQL, reduciendo la latencia de respuesta en un 35%.
  * Automaticé pipelines de CI/CD en GitHub Actions procesando más de 50 despliegues semanales con 99.9% de uptime.
  * Diseñé la arquitectura de bases de datos y consultas optimizadas para alto tráfico.

Backend Developer | CloudSolutions | (2018 - 2021)
  * Desarrollé APIs RESTful en Python y gestioné despliegues en AWS (ECS, S3).
  * Participé en sprints ágiles Scrum y revisiones de código de equipo.

TECHNICAL SKILLS
Python, FastAPI, PostgreSQL, Docker, AWS, CI/CD, Git, Linux, REST APIs

EDUCATION
Grado en Ingeniería Informática - Universidad Politécnica de Madrid (2018)`,
  builderSample: {
    fullName: "Nombre de ejemplo",
    location: "Madrid, España",
    skills: ["Python", "FastAPI", "PostgreSQL", "Docker", "AWS", "CI/CD", "Redis", "Git", "Microservicios", "Scrum"],
    experience: [
      {
        role: "Lead Backend Developer",
        company: "Tech Innovators SL",
        dates: "2021 - Presente",
        location: "Madrid",
        bullets: [
          "Lideré la migración de microservicios con FastAPI y PostgreSQL, reduciendo la latencia de respuesta en un 35%.",
          "Automaticé pipelines de CI/CD en GitHub Actions procesando más de 50 despliegues semanales con 99.9% de uptime.",
          "Implementé capas de caché distribuida en Redis optimizando la concurrencia a más de 10,000 req/s.",
        ],
      },
      {
        role: "Backend Developer",
        company: "CloudSolutions",
        dates: "2018 - 2021",
        location: "Madrid",
        bullets: [
          "Desarrollé APIs RESTful en Python y gestioné despliegues en AWS (ECS, S3).",
          "Diseñé modelos relacionales y reduje tiempos de consultas complejas en un 20%.",
        ],
      },
    ],
    education: [
      {
        degree: "Grado en Ingeniería Informática",
        institution: "Universidad Politécnica de Madrid",
        year: "2018",
        notes: "Especialización en Sistemas Distribuidos y Arquitectura de Software.",
      },
    ],
  },
  profiles: [
    {
      title: "[DEMO] Backend Junior (ejemplo sintético)",
      name: "Alex Demo",
      contactLine: "alex.demo@example.com | +34 600 000 001",
      summary: "Desarrollador backend junior (perfil sintético de demostración) con formación en Java, Spring Boot y SQL.",
      experience: "Backend intern | DemoLabs (2023)\n* Built REST endpoints with Spring Boot and PostgreSQL.",
      education: "Técnico Superior en Desarrollo de Aplicaciones Multiplataforma (demo)",
      skills: "Java, Spring Boot, PostgreSQL, Git, Docker",
      summaryLine: "Desarrollador backend junior (perfil sintético de demostración).",
    },
    {
      title: "[DEMO] Dependiente de tienda (ejemplo sintético)",
      name: "Sam Demo",
      contactLine: "sam.demo@example.com | +34 600 000 002",
      summary: "Dependiente de tienda (perfil sintético de demostración) centrado en atención al cliente y reposición.",
      experience: "Store associate | DemoMart (2022 - 2023)\n* Served customers at the counter and kept shelves stocked.",
      education: "Educación secundaria (demo)",
      skills: "Customer service, restocking, cash register",
      summaryLine: "Dependiente de tienda (perfil sintético de demostración).",
    },
  ],
};

const en: DemoContent = {
  jobTemplates: [
    {
      name: "Backend Junior Java (DAM / Spring Boot)",
      text: `We are looking for a Junior Java Backend Developer with knowledge of Spring Boot, SQL (MySQL or PostgreSQL), REST APIs and Git.
Requirements:
- Higher Technician in Multiplatform Application Development (DAM) or a Computer Engineering degree.
- Experience developing with Java and Spring Boot.
- Relational databases (PostgreSQL / MySQL) and version control with Git.
- Unit testing with JUnit and containerization with Docker.`,
    },
    {
      name: "Mobile Android Junior (DAM / Kotlin)",
      text: `We are looking for a Junior Android Developer with knowledge of Kotlin, Java, Android SDK and SQLite.
Requirements:
- Higher Technician degree in DAM.
- Experience with Kotlin, REST API consumption and local persistence (Room or SQLite).
- Firebase experience and MVVM architecture are a plus.`,
    },
    {
      name: "Fullstack Junior (DAM/DAW / React / FastAPI)",
      text: `We are looking for a Junior Fullstack Developer trained in DAM or DAW.
Requirements:
- Frontend development with React, TypeScript and Tailwind CSS.
- Backend development with Python (FastAPI or Django) and PostgreSQL databases.
- Containers with Docker and Git.`,
    },
    {
      name: "Backend Junior / Python (DAM / Docker / AWS)",
      text: `We are looking for a Junior Backend / Python Developer with knowledge of Java, Spring Boot, REST APIs, SQL and Docker.
Requirements:
- Training in DAM, DAW or Computer Engineering.
- Development experience with Python or Java (Spring Boot).
- Relational databases (PostgreSQL or MySQL).
- Knowledge of Git, Docker and Linux environments.
- Interest or training in Cloud (AWS) and Data / Artificial Intelligence is a plus.`,
    },
    {
      name: "Senior Backend (Python / FastAPI / AWS / Redis)",
      text: `We are looking for a Senior Backend Developer with solid experience in Python, FastAPI, Docker, PostgreSQL and AWS.
Requirements:
- More than 4 years of backend development experience with microservices.
- Mastery of relational databases (PostgreSQL) and caching with Redis.
- Demonstrable experience with AWS deployments and CI/CD pipeline automation with GitHub Actions.
- Clean architecture best practices, automated testing (Pytest) and agile methodologies (Scrum).`,
    },
    {
      name: "Cashier / Restocker (Retail - Pepco)",
      text: `If you love the retail sector and are looking for a place to develop your full potential, join the Pepco team!
We are looking for part-time cashiers/restockers for our stores.
Your mission will be to support daily sales by offering exceptional customer service in store and at the till, restocking products and looking after the store image.
What will you do as a Cashier/Restocker?:
- You will serve customers, both on the shop floor and at the till.
- You will look after the store image, ensuring the established standards.
- You will restock merchandise following the established procedures.
- You will ensure the organization, cleanliness and tidiness of the store and warehouse.
What do we expect from you?:
- Customer service experience, preferably in retail and/or food stores, of at least 6 months.
- Good teamwork skills, customer orientation and dynamism.
- Interest in part-time work.
- English knowledge for customer service will be positively valued.`,
    },
  ],
  sampleCvText: `[DEMO] SAMPLE NAME
sample.name@example.com | +34 600 000 000 | Sample City
--------------------------------------------------

PROFESSIONAL SUMMARY
Senior Software Engineer with more than 7 years of experience designing scalable cloud architectures.

WORK EXPERIENCE
Lead Backend Developer | Tech Innovators SL | (2021 - Present)
  * Led the microservices migration with FastAPI and PostgreSQL, reducing response latency by 35%.
  * Automated CI/CD pipelines in GitHub Actions processing more than 50 weekly deployments with 99.9% uptime.
  * Designed the database architecture and optimized queries for high traffic.

Backend Developer | CloudSolutions | (2018 - 2021)
  * Developed RESTful APIs in Python and managed deployments on AWS (ECS, S3).
  * Took part in agile Scrum sprints and team code reviews.

TECHNICAL SKILLS
Python, FastAPI, PostgreSQL, Docker, AWS, CI/CD, Git, Linux, REST APIs

EDUCATION
Degree in Computer Engineering - Technical University of Madrid (2018)`,
  builderSample: {
    fullName: "Sample Name",
    location: "Madrid, Spain",
    skills: ["Python", "FastAPI", "PostgreSQL", "Docker", "AWS", "CI/CD", "Redis", "Git", "Microservices", "Scrum"],
    experience: [
      {
        role: "Lead Backend Developer",
        company: "Tech Innovators SL",
        dates: "2021 - Present",
        location: "Madrid",
        bullets: [
          "Led the microservices migration with FastAPI and PostgreSQL, reducing response latency by 35%.",
          "Automated CI/CD pipelines in GitHub Actions processing more than 50 weekly deployments with 99.9% uptime.",
          "Implemented distributed Redis cache layers optimizing concurrency to more than 10,000 req/s.",
        ],
      },
      {
        role: "Backend Developer",
        company: "CloudSolutions",
        dates: "2018 - 2021",
        location: "Madrid",
        bullets: [
          "Developed RESTful APIs in Python and managed deployments on AWS (ECS, S3).",
          "Designed relational models and reduced complex query times by 20%.",
        ],
      },
    ],
    education: [
      {
        degree: "Degree in Computer Engineering",
        institution: "Technical University of Madrid",
        year: "2018",
        notes: "Specialization in Distributed Systems and Software Architecture.",
      },
    ],
  },
  profiles: [
    {
      title: "[DEMO] Backend Junior (synthetic sample)",
      name: "Alex Demo",
      contactLine: "alex.demo@example.com | +34 600 000 001",
      summary: "Junior backend developer (synthetic demo profile) with Java, Spring Boot and SQL training.",
      experience: "Backend intern | DemoLabs (2023)\n* Built REST endpoints with Spring Boot and PostgreSQL.",
      education: "Higher Technician in Multiplatform Application Development (demo)",
      skills: "Java, Spring Boot, PostgreSQL, Git, Docker",
      summaryLine: "Junior backend developer (synthetic demo profile).",
    },
    {
      title: "[DEMO] Retail associate (synthetic sample)",
      name: "Sam Demo",
      contactLine: "sam.demo@example.com | +34 600 000 002",
      summary: "Retail associate (synthetic demo profile) focused on customer service and restocking.",
      experience: "Store associate | DemoMart (2022 - 2023)\n* Served customers at the counter and kept shelves stocked.",
      education: "Secondary education (demo)",
      skills: "Customer service, restocking, cash register",
      summaryLine: "Retail associate (synthetic demo profile).",
    },
  ],
};

const de: DemoContent = {
  jobTemplates: [
    {
      name: "Backend Junior Java (DAM / Spring Boot)",
      text: `Wir suchen einen Junior Java Backend-Entwickler mit Kenntnissen in Spring Boot, SQL (MySQL oder PostgreSQL), REST-APIs und Git.
Anforderungen:
- Ausbildung als Fachinformatiker für Anwendungsentwicklung (DAM) oder Informatikstudium.
- Erfahrung in der Entwicklung mit Java und Spring Boot.
- Relationale Datenbanken (PostgreSQL / MySQL) und Versionskontrolle mit Git.
- Unit-Tests mit JUnit und Containerisierung mit Docker.`,
    },
    {
      name: "Mobile Android Junior (DAM / Kotlin)",
      text: `Wir suchen einen Junior Android-Entwickler mit Kenntnissen in Kotlin, Java, Android SDK und SQLite.
Anforderungen:
- Abschluss in Anwendungsentwicklung (DAM).
- Erfahrung mit Kotlin, REST-API-Anbindung und lokaler Persistenz (Room oder SQLite).
- Firebase-Erfahrung und MVVM-Architektur sind von Vorteil.`,
    },
    {
      name: "Fullstack Junior (DAM/DAW / React / FastAPI)",
      text: `Wir suchen einen Junior Fullstack-Entwickler mit Ausbildung in DAM oder DAW.
Anforderungen:
- Frontend-Entwicklung mit React, TypeScript und Tailwind CSS.
- Backend-Entwicklung mit Python (FastAPI oder Django) und PostgreSQL-Datenbanken.
- Container mit Docker und Git.`,
    },
    {
      name: "Backend Junior / Python (DAM / Docker / AWS)",
      text: `Wir suchen einen Junior Backend- / Python-Entwickler mit Kenntnissen in Java, Spring Boot, REST-APIs, SQL und Docker.
Anforderungen:
- Ausbildung in DAM, DAW oder Informatik.
- Entwicklungserfahrung mit Python oder Java (Spring Boot).
- Relationale Datenbanken (PostgreSQL oder MySQL).
- Kenntnisse in Git, Docker und Linux-Umgebungen.
- Interesse oder Ausbildung in Cloud (AWS) und Data / Künstlicher Intelligenz ist von Vorteil.`,
    },
    {
      name: "Senior Backend (Python / FastAPI / AWS / Redis)",
      text: `Wir suchen einen Senior Backend-Entwickler mit solider Erfahrung in Python, FastAPI, Docker, PostgreSQL und AWS.
Anforderungen:
- Mehr als 4 Jahre Erfahrung in der Backend-Entwicklung mit Microservices.
- Beherrschung relationaler Datenbanken (PostgreSQL) und Caching mit Redis.
- Nachweisbare Erfahrung mit AWS-Deployments und CI/CD-Pipeline-Automatisierung mit GitHub Actions.
- Clean-Architecture-Praktiken, automatisierte Tests (Pytest) und agile Methoden (Scrum).`,
    },
    {
      name: "Kassierer / Regalauffüller (Retail - Pepco)",
      text: `Wenn du den Einzelhandel liebst und einen Ort suchst, an dem du dein volles Potenzial entfalten kannst, komm ins Pepco-Team!
Wir suchen Kassierer/Regalauffüller in Teilzeit für unsere Filialen.
Deine Aufgabe ist es, den täglichen Verkauf zu unterstützen, indem du im Laden und an der Kasse einen außergewöhnlichen Kundenservice bietest, Produkte auffüllst und auf das Erscheinungsbild der Filiale achtest.
Was wirst du als Kassierer/Regalauffüller tun?:
- Du bedienst Kunden, sowohl auf der Verkaufsfläche als auch an der Kasse.
- Du achtest auf das Erscheinungsbild der Filiale und stellst die festgelegten Standards sicher.
- Du füllst Ware nach den festgelegten Verfahren auf.
- Du stellst Organisation, Sauberkeit und Ordnung in Filiale und Lager sicher.
Was erwarten wir von dir?:
- Erfahrung im Kundenservice, vorzugsweise im Einzelhandel und/oder Lebensmittelbereich, von mindestens 6 Monaten.
- Gute Teamfähigkeit, Kundenorientierung und Dynamik.
- Interesse an Teilzeitarbeit.
- Englischkenntnisse für den Kundenservice werden positiv bewertet.`,
    },
  ],
  sampleCvText: `[DEMO] BEISPIELNAME
beispiel.name@example.com | +34 600 000 000 | Beispielstadt
--------------------------------------------------

PROFESSIONAL SUMMARY
Senior Software Engineer mit mehr als 7 Jahren Erfahrung in der Entwicklung skalierbarer Cloud-Architekturen.

WORK EXPERIENCE
Lead Backend Developer | Tech Innovators SL | (2021 - heute)
  * Leitete die Microservices-Migration mit FastAPI und PostgreSQL und reduzierte die Antwortlatenz um 35%.
  * Automatisierte CI/CD-Pipelines in GitHub Actions mit mehr als 50 wöchentlichen Deployments und 99.9% Uptime.
  * Entwarf die Datenbankarchitektur und optimierte Abfragen für hohen Traffic.

Backend Developer | CloudSolutions | (2018 - 2021)
  * Entwickelte RESTful-APIs in Python und verwaltete Deployments auf AWS (ECS, S3).
  * Nahm an agilen Scrum-Sprints und Team-Code-Reviews teil.

TECHNICAL SKILLS
Python, FastAPI, PostgreSQL, Docker, AWS, CI/CD, Git, Linux, REST APIs

EDUCATION
Informatikstudium - Technische Universität Madrid (2018)`,
  builderSample: {
    fullName: "Beispielname",
    location: "Madrid, Spanien",
    skills: ["Python", "FastAPI", "PostgreSQL", "Docker", "AWS", "CI/CD", "Redis", "Git", "Microservices", "Scrum"],
    experience: [
      {
        role: "Lead Backend Developer",
        company: "Tech Innovators SL",
        dates: "2021 - heute",
        location: "Madrid",
        bullets: [
          "Leitete die Microservices-Migration mit FastAPI und PostgreSQL und reduzierte die Antwortlatenz um 35%.",
          "Automatisierte CI/CD-Pipelines in GitHub Actions mit mehr als 50 wöchentlichen Deployments und 99.9% Uptime.",
          "Implementierte verteilte Redis-Cache-Schichten und optimierte die Parallelität auf mehr als 10.000 req/s.",
        ],
      },
      {
        role: "Backend Developer",
        company: "CloudSolutions",
        dates: "2018 - 2021",
        location: "Madrid",
        bullets: [
          "Entwickelte RESTful-APIs in Python und verwaltete Deployments auf AWS (ECS, S3).",
          "Entwarf relationale Modelle und reduzierte komplexe Abfragezeiten um 20%.",
        ],
      },
    ],
    education: [
      {
        degree: "Informatikstudium",
        institution: "Technische Universität Madrid",
        year: "2018",
        notes: "Spezialisierung auf Verteilte Systeme und Softwarearchitektur.",
      },
    ],
  },
  profiles: [
    {
      title: "[DEMO] Backend Junior (synthetisches Beispiel)",
      name: "Alex Demo",
      contactLine: "alex.demo@example.com | +34 600 000 001",
      summary: "Junior Backend-Entwickler (synthetisches Demo-Profil) mit Ausbildung in Java, Spring Boot und SQL.",
      experience: "Backend intern | DemoLabs (2023)\n* Baute REST-Endpunkte mit Spring Boot und PostgreSQL.",
      education: "Fachinformatiker für Anwendungsentwicklung (Demo)",
      skills: "Java, Spring Boot, PostgreSQL, Git, Docker",
      summaryLine: "Junior Backend-Entwickler (synthetisches Demo-Profil).",
    },
    {
      title: "[DEMO] Verkäufer im Einzelhandel (synthetisches Beispiel)",
      name: "Sam Demo",
      contactLine: "sam.demo@example.com | +34 600 000 002",
      summary: "Verkäufer im Einzelhandel (synthetisches Demo-Profil) mit Fokus auf Kundenservice und Regalauffüllung.",
      experience: "Store associate | DemoMart (2022 - 2023)\n* Bediente Kunden an der Theke und hielt die Regale gefüllt.",
      education: "Sekundarschulbildung (Demo)",
      skills: "Kundenservice, Regalauffüllung, Kasse",
      summaryLine: "Verkäufer im Einzelhandel (synthetisches Demo-Profil).",
    },
  ],
};

const fr: DemoContent = {
  jobTemplates: [
    {
      name: "Backend Junior Java (DAM / Spring Boot)",
      text: `Nous recherchons un Développeur Backend Junior Java avec des connaissances en Spring Boot, SQL (MySQL ou PostgreSQL), APIs REST et Git.
Exigences :
- Formation de Technicien Supérieur en Développement d'Applications Multiplateformes (DAM) ou diplôme d'ingénieur en informatique.
- Expérience en développement avec Java et Spring Boot.
- Bases de données relationnelles (PostgreSQL / MySQL) et contrôle de versions avec Git.
- Tests unitaires avec JUnit et conteneurisation avec Docker.`,
    },
    {
      name: "Mobile Android Junior (DAM / Kotlin)",
      text: `Nous recherchons un Développeur Android Junior avec des connaissances en Kotlin, Java, Android SDK et SQLite.
Exigences :
- Diplôme de Technicien Supérieur en DAM.
- Expérience avec Kotlin, consommation d'APIs REST et persistance locale (Room ou SQLite).
- Expérience avec Firebase et architecture MVVM appréciée.`,
    },
    {
      name: "Fullstack Junior (DAM/DAW / React / FastAPI)",
      text: `Nous recherchons un Développeur Fullstack Junior formé en DAM ou DAW.
Exigences :
- Développement frontend avec React, TypeScript et Tailwind CSS.
- Développement backend avec Python (FastAPI ou Django) et bases de données PostgreSQL.
- Conteneurs avec Docker et Git.`,
    },
    {
      name: "Backend Junior / Python (DAM / Docker / AWS)",
      text: `Nous recherchons un Développeur Backend Junior / Python avec des connaissances en Java, Spring Boot, APIs REST, SQL et Docker.
Exigences :
- Formation en DAM, DAW ou ingénierie informatique.
- Expérience en développement avec Python ou Java (Spring Boot).
- Bases de données relationnelles (PostgreSQL ou MySQL).
- Connaissances de Git, Docker et environnements Linux.
- Intérêt ou formation en Cloud (AWS) et Data / Intelligence Artificielle appréciés.`,
    },
    {
      name: "Senior Backend (Python / FastAPI / AWS / Redis)",
      text: `Nous recherchons un Senior Backend Developer avec une solide expérience en Python, FastAPI, Docker, PostgreSQL et AWS.
Exigences :
- Plus de 4 ans d'expérience en développement backend avec microservices.
- Maîtrise des bases de données relationnelles (PostgreSQL) et du caching avec Redis.
- Expérience démontrable en déploiements AWS et automatisation de pipelines CI/CD avec GitHub Actions.
- Bonnes pratiques d'architecture propre, tests automatisés (Pytest) et méthodologies agiles (Scrum).`,
    },
    {
      name: "Caissier / Réassortisseur (Retail - Pepco)",
      text: `Si tu aimes le secteur retail et que tu cherches un endroit où développer tout ton potentiel, rejoins l'équipe Pepco !
Nous recherchons des caissiers/réassortisseurs à temps partiel pour nos magasins.
Ta mission sera de soutenir la vente quotidienne en offrant un service client exceptionnel en magasin et en caisse, de réassortir les produits et de veiller à l'image du magasin.
Que feras-tu en tant que Caissier/réassortisseur ? :
- Tu serviras les clients, tant en surface de vente qu'en caisse.
- Tu veilleras à l'image du magasin, en garantissant les standards établis.
- Tu effectueras le réassort des marchandises selon les procédures établies.
- Tu assureras l'organisation, la propreté et l'ordre du magasin et de l'entrepôt.
Qu'attendons-nous de toi ? :
- Expérience en service client, de préférence en magasins retail et/ou alimentaires, d'au moins 6 mois.
- Bonnes compétences en travail d'équipe, orientation client et dynamisme.
- Intérêt pour le travail à temps partiel.
- Des connaissances en anglais pour le service client seront valorisées positivement.`,
    },
  ],
  sampleCvText: `[DEMO] NOM D'EXEMPLE
nom.exemple@example.com | +34 600 000 000 | Ville d'exemple
--------------------------------------------------

PROFESSIONAL SUMMARY
Senior Software Engineer avec plus de 7 ans d'expérience dans la conception d'architectures cloud scalables.

WORK EXPERIENCE
Lead Backend Developer | Tech Innovators SL | (2021 - Présent)
  * J'ai dirigé la migration de microservices avec FastAPI et PostgreSQL, réduisant la latence de réponse de 35 %.
  * J'ai automatisé des pipelines CI/CD dans GitHub Actions traitant plus de 50 déploiements hebdomadaires avec 99.9% d'uptime.
  * J'ai conçu l'architecture de bases de données et des requêtes optimisées pour un trafic élevé.

Backend Developer | CloudSolutions | (2018 - 2021)
  * J'ai développé des APIs RESTful en Python et géré des déploiements sur AWS (ECS, S3).
  * J'ai participé à des sprints agiles Scrum et à des revues de code en équipe.

TECHNICAL SKILLS
Python, FastAPI, PostgreSQL, Docker, AWS, CI/CD, Git, Linux, REST APIs

EDUCATION
Diplôme d'ingénieur en informatique - Université Polytechnique de Madrid (2018)`,
  builderSample: {
    fullName: "Nom d'exemple",
    location: "Madrid, Espagne",
    skills: ["Python", "FastAPI", "PostgreSQL", "Docker", "AWS", "CI/CD", "Redis", "Git", "Microservices", "Scrum"],
    experience: [
      {
        role: "Lead Backend Developer",
        company: "Tech Innovators SL",
        dates: "2021 - Présent",
        location: "Madrid",
        bullets: [
          "J'ai dirigé la migration de microservices avec FastAPI et PostgreSQL, réduisant la latence de réponse de 35 %.",
          "J'ai automatisé des pipelines CI/CD dans GitHub Actions traitant plus de 50 déploiements hebdomadaires avec 99.9% d'uptime.",
          "J'ai implémenté des couches de cache distribué Redis optimisant la concurrence à plus de 10 000 req/s.",
        ],
      },
      {
        role: "Backend Developer",
        company: "CloudSolutions",
        dates: "2018 - 2021",
        location: "Madrid",
        bullets: [
          "J'ai développé des APIs RESTful en Python et géré des déploiements sur AWS (ECS, S3).",
          "J'ai conçu des modèles relationnels et réduit les temps de requêtes complexes de 20 %.",
        ],
      },
    ],
    education: [
      {
        degree: "Diplôme d'ingénieur en informatique",
        institution: "Université Polytechnique de Madrid",
        year: "2018",
        notes: "Spécialisation en Systèmes Distribués et Architecture Logicielle.",
      },
    ],
  },
  profiles: [
    {
      title: "[DEMO] Backend Junior (exemple synthétique)",
      name: "Alex Demo",
      contactLine: "alex.demo@example.com | +34 600 000 001",
      summary: "Développeur backend junior (profil synthétique de démonstration) formé à Java, Spring Boot et SQL.",
      experience: "Backend intern | DemoLabs (2023)\n* J'ai construit des endpoints REST avec Spring Boot et PostgreSQL.",
      education: "Technicien Supérieur en Développement d'Applications Multiplateformes (démo)",
      skills: "Java, Spring Boot, PostgreSQL, Git, Docker",
      summaryLine: "Développeur backend junior (profil synthétique de démonstration).",
    },
    {
      title: "[DEMO] Vendeur en magasin (exemple synthétique)",
      name: "Sam Demo",
      contactLine: "sam.demo@example.com | +34 600 000 002",
      summary: "Vendeur en magasin (profil synthétique de démonstration) centré sur le service client et le réassort.",
      experience: "Store associate | DemoMart (2022 - 2023)\n* J'ai servi les clients au comptoir et gardé les rayons remplis.",
      education: "Enseignement secondaire (démo)",
      skills: "Service client, réassort, caisse",
      summaryLine: "Vendeur en magasin (profil synthétique de démonstration).",
    },
  ],
};

const it: DemoContent = {
  jobTemplates: [
    {
      name: "Backend Junior Java (DAM / Spring Boot)",
      text: `Cerchiamo uno Sviluppatore Backend Junior Java con conoscenze di Spring Boot, SQL (MySQL o PostgreSQL), API REST e Git.
Requisiti:
- Formazione da Tecnico Superiore in Sviluppo di Applicazioni Multipiattaforma (DAM) o laurea in Ingegneria Informatica.
- Esperienza di sviluppo con Java e Spring Boot.
- Database relazionali (PostgreSQL / MySQL) e controllo di versione con Git.
- Test unitari con JUnit e containerizzazione con Docker.`,
    },
    {
      name: "Mobile Android Junior (DAM / Kotlin)",
      text: `Cerchiamo uno Sviluppatore Android Junior con conoscenze di Kotlin, Java, Android SDK e SQLite.
Requisiti:
- Diploma di Tecnico Superiore in DAM.
- Esperienza con Kotlin, consumo di API REST e persistenza locale (Room o SQLite).
- Esperienza con Firebase e architettura MVVM gradita.`,
    },
    {
      name: "Fullstack Junior (DAM/DAW / React / FastAPI)",
      text: `Cerchiamo uno Sviluppatore Fullstack Junior con formazione in DAM o DAW.
Requisiti:
- Sviluppo frontend con React, TypeScript e Tailwind CSS.
- Sviluppo backend con Python (FastAPI o Django) e database PostgreSQL.
- Container con Docker e Git.`,
    },
    {
      name: "Backend Junior / Python (DAM / Docker / AWS)",
      text: `Cerchiamo uno Sviluppatore Backend Junior / Python con conoscenze di Java, Spring Boot, API REST, SQL e Docker.
Requisiti:
- Formazione in DAM, DAW o Ingegneria Informatica.
- Esperienza di sviluppo con Python o Java (Spring Boot).
- Database relazionali (PostgreSQL o MySQL).
- Conoscenze di Git, Docker e ambienti Linux.
- Interesse o formazione in Cloud (AWS) e Data / Intelligenza Artificiale graditi.`,
    },
    {
      name: "Senior Backend (Python / FastAPI / AWS / Redis)",
      text: `Cerchiamo un Senior Backend Developer con solida esperienza in Python, FastAPI, Docker, PostgreSQL e AWS.
Requisiti:
- Più di 4 anni di esperienza nello sviluppo backend con microservizi.
- Padronanza dei database relazionali (PostgreSQL) e caching con Redis.
- Esperienza dimostrabile in deployment su AWS e automazione di pipeline CI/CD con GitHub Actions.
- Buone pratiche di architettura pulita, testing automatizzato (Pytest) e metodologie agili (Scrum).`,
    },
    {
      name: "Cassiere / Rifornitore (Retail - Pepco)",
      text: `Se ami il settore retail e stai cercando un luogo in cui sviluppare tutto il tuo potenziale, unisciti al team Pepco!
Stiamo cercando cassieri/rifornitori part-time per i nostri negozi.
La tua missione sarà supportare la vendita quotidiana offrendo un'attenzione eccezionale ai clienti in negozio e in cassa, rifornire i prodotti e curare l'immagine del negozio.
Cosa farai come Cassiere/rifornitore?:
- Offrirai assistenza ai clienti, sia in sala vendita sia in cassa.
- Curerai l'immagine del negozio, garantendo gli standard stabiliti.
- Effettuerai il rifornimento della merce secondo le procedure stabilite.
- Assicurerai l'organizzazione, la pulizia e l'ordine del negozio e del magazzino.
Cosa ci aspettiamo da te?:
- Esperienza nell'assistenza ai clienti, preferibilmente in negozi retail e/o alimentari, di almeno 6 mesi.
- Buone capacità di lavoro di squadra, orientamento al cliente e dinamismo.
- Interesse per il lavoro part-time.
- Saranno valutate positivamente conoscenze di inglese per l'assistenza ai clienti.`,
    },
  ],
  sampleCvText: `[DEMO] NOME DI ESEMPIO
nome.esempio@example.com | +34 600 000 000 | Città di esempio
--------------------------------------------------

PROFESSIONAL SUMMARY
Senior Software Engineer con più di 7 anni di esperienza nella progettazione di architetture cloud scalabili.

WORK EXPERIENCE
Lead Backend Developer | Tech Innovators SL | (2021 - Presente)
  * Ho guidato la migrazione di microservizi con FastAPI e PostgreSQL, riducendo la latenza di risposta del 35%.
  * Ho automatizzato pipeline CI/CD in GitHub Actions elaborando più di 50 deployment settimanali con 99.9% di uptime.
  * Ho progettato l'architettura di database e query ottimizzate per traffico elevato.

Backend Developer | CloudSolutions | (2018 - 2021)
  * Ho sviluppato API RESTful in Python e gestito deployment su AWS (ECS, S3).
  * Ho partecipato a sprint agili Scrum e revisioni di codice di squadra.

TECHNICAL SKILLS
Python, FastAPI, PostgreSQL, Docker, AWS, CI/CD, Git, Linux, REST APIs

EDUCATION
Laurea in Ingegneria Informatica - Università Politecnica di Madrid (2018)`,
  builderSample: {
    fullName: "Nome di esempio",
    location: "Madrid, Spagna",
    skills: ["Python", "FastAPI", "PostgreSQL", "Docker", "AWS", "CI/CD", "Redis", "Git", "Microservizi", "Scrum"],
    experience: [
      {
        role: "Lead Backend Developer",
        company: "Tech Innovators SL",
        dates: "2021 - Presente",
        location: "Madrid",
        bullets: [
          "Ho guidato la migrazione di microservizi con FastAPI e PostgreSQL, riducendo la latenza di risposta del 35%.",
          "Ho automatizzato pipeline CI/CD in GitHub Actions elaborando più di 50 deployment settimanali con 99.9% di uptime.",
          "Ho implementato strati di cache distribuita Redis ottimizzando la concorrenza a più di 10.000 req/s.",
        ],
      },
      {
        role: "Backend Developer",
        company: "CloudSolutions",
        dates: "2018 - 2021",
        location: "Madrid",
        bullets: [
          "Ho sviluppato API RESTful in Python e gestito deployment su AWS (ECS, S3).",
          "Ho progettato modelli relazionali e ridotto i tempi di query complesse del 20%.",
        ],
      },
    ],
    education: [
      {
        degree: "Laurea in Ingegneria Informatica",
        institution: "Università Politecnica di Madrid",
        year: "2018",
        notes: "Specializzazione in Sistemi Distribuiti e Architettura Software.",
      },
    ],
  },
  profiles: [
    {
      title: "[DEMO] Backend Junior (esempio sintetico)",
      name: "Alex Demo",
      contactLine: "alex.demo@example.com | +34 600 000 001",
      summary: "Sviluppatore backend junior (profilo sintetico dimostrativo) con formazione in Java, Spring Boot e SQL.",
      experience: "Backend intern | DemoLabs (2023)\n* Ho costruito endpoint REST con Spring Boot e PostgreSQL.",
      education: "Tecnico Superiore in Sviluppo di Applicazioni Multipiattaforma (demo)",
      skills: "Java, Spring Boot, PostgreSQL, Git, Docker",
      summaryLine: "Sviluppatore backend junior (profilo sintetico dimostrativo).",
    },
    {
      title: "[DEMO] Commesso di negozio (esempio sintetico)",
      name: "Sam Demo",
      contactLine: "sam.demo@example.com | +34 600 000 002",
      summary: "Commesso di negozio (profilo sintetico dimostrativo) incentrato su assistenza ai clienti e rifornimento.",
      experience: "Store associate | DemoMart (2022 - 2023)\n* Ho servito i clienti al banco e mantenuto gli scaffali riforniti.",
      education: "Istruzione secondaria (demo)",
      skills: "Assistenza clienti, rifornimento, cassa",
      summaryLine: "Commesso di negozio (profilo sintetico dimostrativo).",
    },
  ],
};

const zh: DemoContent = {
  jobTemplates: [
    {
      name: "初级 Java 后端 (DAM / Spring Boot)",
      text: `我们正在招聘一名初级 Java 后端开发人员，要求掌握 Spring Boot、SQL（MySQL 或 PostgreSQL）、REST API 和 Git。
要求：
- 多平台应用开发高级技师 (DAM) 或计算机工程学位。
- 使用 Java 和 Spring Boot 的开发经验。
- 关系型数据库（PostgreSQL / MySQL）和使用 Git 的版本控制。
- 使用 JUnit 的单元测试和使用 Docker 的容器化。`,
    },
    {
      name: "初级 Android 移动开发 (DAM / Kotlin)",
      text: `我们正在招聘一名初级 Android 开发人员，要求掌握 Kotlin、Java、Android SDK 和 SQLite。
要求：
- DAM 高级技师学位。
- Kotlin、REST API 调用和本地持久化（Room 或 SQLite）经验。
- 有 Firebase 经验和 MVVM 架构者优先。`,
    },
    {
      name: "初级全栈 (DAM/DAW / React / FastAPI)",
      text: `我们正在招聘一名受过 DAM 或 DAW 培训的初级全栈开发人员。
要求：
- 使用 React、TypeScript 和 Tailwind CSS 的前端开发。
- 使用 Python（FastAPI 或 Django）和 PostgreSQL 数据库的后端开发。
- 使用 Docker 和 Git 的容器。`,
    },
    {
      name: "初级后端 / Python (DAM / Docker / AWS)",
      text: `我们正在招聘一名初级后端 / Python 开发人员，要求掌握 Java、Spring Boot、REST API、SQL 和 Docker。
要求：
- DAM、DAW 或计算机工程培训。
- 使用 Python 或 Java (Spring Boot) 的开发经验。
- 关系型数据库（PostgreSQL 或 MySQL）。
- Git、Docker 和 Linux 环境知识。
- 对云 (AWS) 和数据 / 人工智能有兴趣或培训者优先。`,
    },
    {
      name: "高级后端 (Python / FastAPI / AWS / Redis)",
      text: `我们正在招聘一名高级后端开发人员，要求在 Python、FastAPI、Docker、PostgreSQL 和 AWS 方面有扎实经验。
要求：
- 4 年以上使用微服务的后端开发经验。
- 精通关系型数据库 (PostgreSQL) 和使用 Redis 的缓存。
- 有 AWS 部署和使用 GitHub Actions 自动化 CI/CD 流水线的可证明经验。
- 整洁架构最佳实践、自动化测试 (Pytest) 和敏捷方法 (Scrum)。`,
    },
    {
      name: "收银员 / 补货员（零售 - Pepco）",
      text: `如果你热爱零售行业，正在寻找一个能充分发挥潜力的地方，欢迎加入 Pepco 团队！
我们正在为门店招聘兼职收银员/补货员。
你的使命是支持日常销售，在店内和收银台为顾客提供卓越的服务，补充商品并维护门店形象。
作为收银员/补货员你将做什么？：
- 你将在销售区和收银台为顾客服务。
- 你将维护门店形象，确保既定标准。
- 你将按照既定程序补充商品。
- 你将确保门店和仓库的组织、清洁和整齐。
我们对你的期望：
- 至少 6 个月的客户服务经验，最好是在零售和/或食品门店。
- 良好的团队合作能力、客户导向和活力。
- 对兼职工作有兴趣。
- 具备客户服务英语知识者将获得积极评价。`,
    },
  ],
  sampleCvText: `[DEMO] 示例姓名
sample.name@example.com | +34 600 000 000 | 示例城市
--------------------------------------------------

PROFESSIONAL SUMMARY
高级软件工程师，拥有 7 年以上设计可扩展云架构的经验。

WORK EXPERIENCE
Lead Backend Developer | Tech Innovators SL | (2021 - 至今)
  * 主导了使用 FastAPI 和 PostgreSQL 的微服务迁移，将响应延迟降低了 35%。
  * 在 GitHub Actions 中自动化了 CI/CD 流水线，每周处理 50 多次部署，可用性达 99.9%。
  * 设计了数据库架构和针对高流量的优化查询。

Backend Developer | CloudSolutions | (2018 - 2021)
  * 用 Python 开发了 RESTful API 并管理了 AWS (ECS, S3) 上的部署。
  * 参与了敏捷 Scrum 冲刺和团队代码审查。

TECHNICAL SKILLS
Python, FastAPI, PostgreSQL, Docker, AWS, CI/CD, Git, Linux, REST APIs

EDUCATION
计算机工程学位 - 马德里理工大学 (2018)`,
  builderSample: {
    fullName: "示例姓名",
    location: "马德里，西班牙",
    skills: ["Python", "FastAPI", "PostgreSQL", "Docker", "AWS", "CI/CD", "Redis", "Git", "微服务", "Scrum"],
    experience: [
      {
        role: "Lead Backend Developer",
        company: "Tech Innovators SL",
        dates: "2021 - 至今",
        location: "马德里",
        bullets: [
          "主导了使用 FastAPI 和 PostgreSQL 的微服务迁移，将响应延迟降低了 35%。",
          "在 GitHub Actions 中自动化了 CI/CD 流水线，每周处理 50 多次部署，可用性达 99.9%。",
          "实现了分布式 Redis 缓存层，将并发优化到每秒 10,000 多个请求。",
        ],
      },
      {
        role: "Backend Developer",
        company: "CloudSolutions",
        dates: "2018 - 2021",
        location: "马德里",
        bullets: [
          "用 Python 开发了 RESTful API 并管理了 AWS (ECS, S3) 上的部署。",
          "设计了关系模型，将复杂查询时间减少了 20%。",
        ],
      },
    ],
    education: [
      {
        degree: "计算机工程学位",
        institution: "马德里理工大学",
        year: "2018",
        notes: "分布式系统和软件架构专业方向。",
      },
    ],
  },
  profiles: [
    {
      title: "[DEMO] 初级后端（合成示例）",
      name: "Alex Demo",
      contactLine: "alex.demo@example.com | +34 600 000 001",
      summary: "初级后端开发人员（合成演示档案），受过 Java、Spring Boot 和 SQL 培训。",
      experience: "Backend intern | DemoLabs (2023)\n* 使用 Spring Boot 和 PostgreSQL 构建了 REST 端点。",
      education: "多平台应用开发高级技师（演示）",
      skills: "Java, Spring Boot, PostgreSQL, Git, Docker",
      summaryLine: "初级后端开发人员（合成演示档案）。",
    },
    {
      title: "[DEMO] 零售店员（合成示例）",
      name: "Sam Demo",
      contactLine: "sam.demo@example.com | +34 600 000 002",
      summary: "零售店员（合成演示档案），专注于客户服务和补货。",
      experience: "Store associate | DemoMart (2022 - 2023)\n* 在柜台为顾客服务并保持货架充足。",
      education: "中等教育（演示）",
      skills: "客户服务，补货，收银机",
      summaryLine: "零售店员（合成演示档案）。",
    },
  ],
};

export const demoContent: Record<Locale, DemoContent> = { es, en, de, fr, it, zh };
