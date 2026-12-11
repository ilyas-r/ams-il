import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function genererPseudoInvite() {
    const numero = Math.floor(100 + Math.random() * 900);
    return `Invité-${numero}`;
}

function extraireIdCompte(token) {
    if(!token || !process.env.JWT_SECRET) return null;
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        return decoded.id_compte || null;
    } catch {
        return null;
    }
}

async function chargerMembresBdd(idSalon, idCompteChef) {
    const rows = await prisma.membreSalon.findMany({
        where: {idSalon},
        orderBy: {createdAt: 'asc'},
        select: {
            idMembre: true,
            idCompte: true,
            pseudo: true,
            socketId: true,
        },
    });

    return rows.map((row) => ({
        socketId: row.socketId || `membre-${row.idMembre}`,
        pseudo: row.pseudo,
        estChef: row.idCompte !== null && row.idCompte === idCompteChef,
    }));
}

export function initMembres(io) {
    io.on('connection', (socket) => {
        socket.on('membres:join', async (data) => {
            const roomId = data ? data.roomId : '';
            if(typeof roomId !== 'string' || roomId.trim() === '') return;
            const codeSalon = roomId.trim();
            socket.join(codeSalon);

            // reutiliser pseudo ou attribuer nouveau

            let pseudo = socket.data.pseudo;
            if(!pseudo) {
                const recu = data && typeof data.pseudo === 'string' ? data.pseudo.trim() : '';
                pseudo = recu.length >= 1 && recu.length <= 16 ? recu : genererPseudoInvite();
                socket.data.pseudo = pseudo
            }

            const idCompte = extraireIdCompte(data ? data.token : null);
            const sessionId = 
                data && typeof data.sessionId === 'string' && data.sessionId.trim() !== ''
                ? data.sessionId.trim().slice(0, 64)
                : socket.id;

            try {
                //cherche le salon dans la table
                const salon = await prisma.salon.findFirst({
                    where: {code: codeSalon, status: 1},
                    select: {idSalon: true, idCompte: true},
                });

                //salon exite pas = on arrete
                if(!salon) return;

                socket.data.membresRoomId = codeSalon;
                socket.data.idSalonBdd = salon.idSalon;
                socket.data.idCompteChefBdd = salon.idCompte;

                //ajoute le membre dans la liste
                await prisma.membreSalon.upsert({
                    where: {
                        idSalon_sessionId: {
                            idSalon: salon.idSalon,
                            sessionId: sessionId,
                        },
                    },
                    create: {
                        idSalon: salon.idSalon,
                        idCompte: idCompte,
                        pseudo: pseudo,
                        sessionId: sessionId,
                        socketId: socket.id,
                    },
                    update: {
                        pseudo: pseudo,
                        socketId: socket.id,
                        idCompte: idCompte,
                    },
                });

                //envoi la liste des membres a jour a tous
                const liste = await chargerMembresBdd(salon.idSalon, salon.idCompte);
                io.to(codeSalon).emit('membres:list', liste);

                // message auto visible uniqument pour ceux qui sont deja
                const texteArrivee = `${pseudo} a rejoint le salon.`;
                    socket.to(codeSalon).emit('salon:notification', {
                    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                    texte: texteArrivee,
                });

                // Message auto pour tout le monde
                io.to(codeSalon).emit('chat:message', {
                    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                    pseudo: 'Système',
                    contenu: texteArrivee,
                    envoyeLe: Date.now(),
                    systeme: true,
                });
            } catch (err) {
                console.error('[membres] Erreur prisma :', err.message);
            }
        });

        //quand un membre quitte
        socket.on('disconnect', async () => {
            const codeSalon = socket.data.membresRoomId;
            const idSalon = socket.data.idSalonBdd;
            if ( !codeSalon || !idSalon) return;

            try {
                await prisma.membreSalon.deleteMany({
                    where: {
                        idSalon: idSalon,
                        socketId: socket.id,
                    },
                });

                //envoi de la nouvelle liste sans le membre
                const liste = await chargerMembresBdd(idSalon, socket.data.idCompteChefBdd);
                io.to(codeSalon).emit('membres:list', liste);

                const pseudo = socket.data.pseudo || 'Un membre';
                const texteDepart = `${pseudo} a quitté le salon.`;

                // message auto aux personnes restantes
                socket.to(codeSalon).emit('salon:notification', {
                    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                    texte: texteDepart,
                });

                // Message auto dans le chat
                io.to(codeSalon).emit('chat:message', {
                    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                    pseudo: 'Système',
                    contenu: texteDepart,
                    envoyeLe: Date.now(),
                    systeme: true,
                });
            } catch (err) {
                console.error('[membres] Erreur prisma :', err.message); 
            }
        });
    });
}