CREATE EXTENSION IF NOT EXISTS postgis;
CREATE TABLE IF NOT EXISTS places (
 id integer generated always as identity primary key,
 name text not null, address text not null, category text not null, offer text not null,
 location geometry(Point,4326) not null, photo integer unique,
 published boolean not null default false
);
INSERT INTO places(name,address,category,offer,location,photo,published) VALUES
('Musée des Confluences','86 quai Perrache, Lyon 2e','Culture','Gratuit',ST_SetSRID(ST_Point(4.8183,45.7336),4326),1,true),
('Parc de la Tête d''Or','Place Général Leclerc, Lyon 6e','Nature','Gratuit',ST_SetSRID(ST_Point(4.852,45.777),4326),2,true),
('Opéra de Lyon','1 place de la Comédie, Lyon 1er','Spectacle','-50 %',ST_SetSRID(ST_Point(4.836,45.7676),4326),6,true),
('Basilique de Fourvière','8 place de Fourvière, Lyon 5e','Patrimoine','Gratuit',ST_SetSRID(ST_Point(4.822,45.7623),4326),3,true),
('Musée des Beaux-Arts','20 place des Terreaux, Lyon 1er','Culture','-30 %',ST_SetSRID(ST_Point(4.8335,45.7668),4326),4,true),
('Théâtre antique','17 rue Cléberg, Lyon 5e','Patrimoine','Gratuit',ST_SetSRID(ST_Point(4.819,45.76),4326),5,true)
ON CONFLICT(photo) DO NOTHING;
