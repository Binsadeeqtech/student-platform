--
-- PostgreSQL database dump
--

\restrict L3Bi1t4C8Hv799BOkPQzShl9kuy8o1WBVKEckb7xnx6C6sJd2622A4dYfxpffiZ

-- Dumped from database version 19.0
-- Dumped by pg_dump version 19.0

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: document_templates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.document_templates (
    id integer NOT NULL,
    institution character varying(255) NOT NULL,
    faculty character varying(255),
    department character varying(255),
    document_type character varying(50) NOT NULL,
    structure_json jsonb NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


--
-- Name: document_templates_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.document_templates_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: document_templates_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.document_templates_id_seq OWNED BY public.document_templates.id;


--
-- Name: formatted_outputs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.formatted_outputs (
    id integer NOT NULL,
    project_id integer,
    file_path character varying(500),
    generated_at timestamp without time zone DEFAULT now()
);


--
-- Name: formatted_outputs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.formatted_outputs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: formatted_outputs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.formatted_outputs_id_seq OWNED BY public.formatted_outputs.id;


--
-- Name: projects; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.projects (
    id integer NOT NULL,
    user_id integer,
    template_id integer,
    course_name character varying(255),
    level character varying(50),
    question_text text,
    number_of_pages integer,
    status character varying(50) DEFAULT 'draft'::character varying,
    created_at timestamp without time zone DEFAULT now(),
    student_name character varying(255),
    group_name character varying(255)
);


--
-- Name: projects_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.projects_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: projects_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.projects_id_seq OWNED BY public.projects.id;


--
-- Name: sections; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sections (
    id integer NOT NULL,
    project_id integer,
    section_key character varying(100) NOT NULL,
    student_content text,
    ai_feedback_json jsonb,
    completed_at timestamp without time zone
);


--
-- Name: sections_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sections_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: sections_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sections_id_seq OWNED BY public.sections.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id integer NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    institution character varying(255),
    registration_number character varying(100),
    consent_given_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now(),
    credits integer DEFAULT 1
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: document_templates id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.document_templates ALTER COLUMN id SET DEFAULT nextval('public.document_templates_id_seq'::regclass);


--
-- Name: formatted_outputs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.formatted_outputs ALTER COLUMN id SET DEFAULT nextval('public.formatted_outputs_id_seq'::regclass);


--
-- Name: projects id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.projects ALTER COLUMN id SET DEFAULT nextval('public.projects_id_seq'::regclass);


--
-- Name: sections id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sections ALTER COLUMN id SET DEFAULT nextval('public.sections_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: document_templates; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.document_templates (id, institution, faculty, department, document_type, structure_json, created_at) FROM stdin;
1	HASSAN USMAN KATSINA POLYTECHNICS	\N	\N	seminar	{"sections": [{"key": "introduction", "title": "Introduction", "prompt": "Introduce your topic."}, {"key": "body", "title": "Main Body", "prompt": "Write the main content."}, {"key": "conclusion", "title": "Conclusion", "prompt": "Conclude your seminar."}]}	2026-12-13 23:44:55.129012
2	HASSAN USMAN KATSINA POLYTECHNICS	\N	\N	assignment	{"sections": [{"key": "introduction", "title": "Introduction", "prompt": "Introduce your topic."}, {"key": "body", "title": "Main Body", "prompt": "Write the main content."}, {"key": "conclusion", "title": "Conclusion", "prompt": "Conclude your assignment."}]}	2026-12-13 23:44:55.129012
3	HASSAN USMAN KATSINA POLYTECHNIC	\N	\N	project	{"sections": [{"key": "chapter_1", "title": "Chapter 1: Introduction", "prompt": "State the background, problem, objectives, and scope of the project."}, {"key": "chapter_2", "title": "Chapter 2: Literature Review", "prompt": "Review related works and theoretical framework."}, {"key": "chapter_3", "title": "Chapter 3: Methodology", "prompt": "Explain the system design, analysis, and tools used."}, {"key": "chapter_4", "title": "Chapter 4: Implementation", "prompt": "Discuss the implementation and results."}, {"key": "chapter_5", "title": "Chapter 5: Conclusion", "prompt": "Summarize the project and suggest future work."}]}	2026-12-14 00:54:41.269997
4	HASSAN USMAN KATSINA POLYTECHNIC	\N	\N	seminar	{"sections": [{"key": "introduction", "title": "Introduction", "prompt": "Introduce your topic, state the problem, and outline the seminar structure."}, {"key": "literature_review", "title": "Literature Review", "prompt": "Review at least 5 relevant sources. Summarize each in your own words and identify the gap."}, {"key": "research_methods", "title": "Research Methods", "prompt": "Describe how you gathered information."}, {"key": "concluding_remarks", "title": "Concluding Remarks", "prompt": "Summarize findings and suggest future work."}]}	2026-12-14 00:55:41.126766
5	HASSAN USMAN KATSINA POLYTECHNIC	\N	\N	assignment	{"sections": [{"key": "introduction", "title": "Introduction", "prompt": "Introduce the topic briefly."}, {"key": "body", "title": "Main Body", "prompt": "Answer the question in detail with points."}, {"key": "conclusion", "title": "Conclusion", "prompt": "Summarize your answer."}]}	2026-12-14 00:55:41.126766
6	HASSAN USMAN KATSINA POLYTECHNICS	\N	\N	project	{"sections": [{"key": "chapter_1_introduction", "title": "Chapter 1: Introduction"}, {"key": "chapter_2_literature_review", "title": "Chapter 2: Literature Review"}, {"key": "chapter_3_methodology", "title": "Chapter 3: Methodology"}, {"key": "chapter_4_results", "title": "Chapter 4: Results & Discussion"}, {"key": "chapter_5_conclusion", "title": "Chapter 5: Conclusion"}]}	2026-12-14 01:03:59.135053
7	HASSAN USMAN KATSINA POLYTECHNICS 	\N	\N	assignment	{"sections": [{"key": "introduction", "title": "Introduction"}, {"key": "body", "title": "Main Body"}, {"key": "conclusion", "title": "Conclusion"}]}	2026-12-14 14:19:21.091229
8	nx,gbvKSJb	\N	\N	assignment	{"sections": [{"key": "introduction", "title": "Introduction"}, {"key": "body", "title": "Main Body"}, {"key": "conclusion", "title": "Conclusion"}]}	2026-12-14 22:43:30.891265
9	sdghhfj	\N	\N	assignment	{"sections": [{"key": "introduction", "title": "Introduction"}, {"key": "body", "title": "Main Body"}, {"key": "conclusion", "title": "Conclusion"}]}	2026-12-14 22:49:49.829623
\.


--
-- Data for Name: formatted_outputs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.formatted_outputs (id, project_id, file_path, generated_at) FROM stdin;
\.


--
-- Data for Name: projects; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.projects (id, user_id, template_id, course_name, level, question_text, number_of_pages, status, created_at, student_name, group_name) FROM stdin;
1	1	1	computer	200	what is computer	20	draft	2026-12-13 23:48:12.438147	\N	\N
2	1	2	INTO TO COMPUTER	200	WHAT IS COMPUTER	4	draft	2026-12-14 00:43:55.81373	ABDULAHMAN ABUBAAR	
3	1	2	COMPUTER	200	WHAT IS KEYBORAD	10	draft	2026-12-14 00:49:11.132057	ABDULRAHMAN ABUBAKAR	
4	1	6	INTRO TO COMPUTER	200	DESIGN AND INPLENMENT THE IMPACT OF COMPUTER IN HOSPITAL	5	draft	2026-12-14 01:03:59.144912	ABDULRAHMAN ABUBAKAR	
5	2	2	INTO TO COMPUTER	200	WHAT IS COMPUTER	9	draft	2026-12-14 13:26:46.383026	SADIQ ISMAIL , HASSAN IBRAHIM 	
6	2	6	PROJECT	400	WHAT IS COMPUTER	34	draft	2026-12-14 13:30:50.844848	ABDULRAHMAN ABUBAKAR 	
7	2	7	INTO TO COMPUTER 1	200	WHAT IS COMPUTER	5	draft	2026-12-14 14:19:21.101075	ABDULRAHMAN ABUBAKAR	
8	2	8	DBVNDKBW	100	sbfks ghblviewuskhjtg	10	draft	2026-12-14 22:43:30.902984	qwfnwkjbv	
9	2	9	fsbjhvs	200	ksdbn lskhdagfblqiaskf	10	draft	2026-12-14 22:49:49.838788	knbfaksbv	
\.


--
-- Data for Name: sections; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sections (id, project_id, section_key, student_content, ai_feedback_json, completed_at) FROM stdin;
1	1	introduction	computer is an electronic machine 	\N	\N
2	1	body	MOUSE KEYBORD	\N	\N
3	1	conclusion	END	\N	\N
4	2	introduction		\N	\N
5	2	body		\N	\N
6	2	conclusion		\N	\N
7	3	introduction	ABDLADBKJABCSKJCS	\N	\N
8	3	body	DDSFBCSKHBFCOASJKBV LAJSMBV LAS	\N	\N
9	3	conclusion	SDJVCIASHKGBVCOAWSDV	\N	\N
10	4	chapter_1_introduction		\N	\N
11	4	chapter_2_literature_review		\N	\N
12	4	chapter_3_methodology		\N	\N
13	4	chapter_4_results		\N	\N
14	4	chapter_5_conclusion		\N	\N
15	5	introduction	IS AN ELCTRONIC MACHINE 	\N	\N
16	5	body	SDASBLAHFKQHFNCKAWSGFBCLQAFWA	\N	\N
17	5	conclusion	FCJWSGAFCKWAGFSHFASF	\N	\N
18	6	chapter_1_introduction		\N	\N
19	6	chapter_2_literature_review		\N	\N
20	6	chapter_3_methodology		\N	\N
21	6	chapter_4_results		\N	\N
22	6	chapter_5_conclusion		\N	\N
23	7	introduction	WHCJVKAHZKFGHN GHVNADLG	\N	\N
24	7	body	WFHWQGFHQOTHCGBQEKJCGNQCKJASHTGN;WEL	\N	\N
25	7	conclusion	SFISHGNCOEQLHCGN2;OQEJLHGCN QOL	\N	\N
26	8	introduction	bvladkjzghbas	\N	\N
27	8	body	skfabs;oglh ea	\N	\N
28	8	conclusion	sdf aksgbcekas	\N	\N
29	9	introduction	dsgf ersg	\N	\N
30	9	body	g ws dgs	\N	\N
31	9	conclusion	 sdsdvd	\N	\N
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, email, password_hash, institution, registration_number, consent_given_at, created_at, credits) FROM stdin;
1	binsadeeqtech@gmail.com	$2b$10$k.kFsj6zrYJRefbSkkSMlO75.5I1Nv96EP./HZoWDUXUyZQyarHKC	HASSAN USMAN KATSINA POLYTECHNICS	H20CS029	2026-12-13 23:22:32.468325	2026-12-13 23:22:32.468325	1
2	sadiqhassan@gmail.com	$2b$10$kNt4Q5YHp5.4I7lFYsByAeFHSE/2bHMwIhME1F76DEkAjfKcV5vpS	HASSAN USMAN KATSINA POLYTECHNICS	H16CS029	2026-12-14 13:24:41.268667	2026-12-14 13:24:41.268667	0
\.


--
-- Name: document_templates_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.document_templates_id_seq', 9, true);


--
-- Name: formatted_outputs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.formatted_outputs_id_seq', 1, false);


--
-- Name: projects_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.projects_id_seq', 9, true);


--
-- Name: sections_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.sections_id_seq', 31, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 2, true);


--
-- Name: document_templates document_templates_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.document_templates
    ADD CONSTRAINT document_templates_pkey PRIMARY KEY (id);


--
-- Name: formatted_outputs formatted_outputs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.formatted_outputs
    ADD CONSTRAINT formatted_outputs_pkey PRIMARY KEY (id);


--
-- Name: projects projects_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_pkey PRIMARY KEY (id);


--
-- Name: sections sections_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sections
    ADD CONSTRAINT sections_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: formatted_outputs formatted_outputs_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.formatted_outputs
    ADD CONSTRAINT formatted_outputs_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE CASCADE;


--
-- Name: projects projects_template_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_template_id_fkey FOREIGN KEY (template_id) REFERENCES public.document_templates(id);


--
-- Name: projects projects_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: sections sections_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sections
    ADD CONSTRAINT sections_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict L3Bi1t4C8Hv799BOkPQzShl9kuy8o1WBVKEckb7xnx6C6sJd2622A4dYfxpffiZ

