export default async function handler(req, res) {
      const VK_TOKEN = process.env.VK_SERVICE_TOKEN;
        const OWNER_ID = '-172654314'; // ПСО Север 18

          if (!VK_TOKEN) {
              return res.status(500).json({ error: "Токен не найден в настройках Vercel" });
                }

                  try {
                      const vkUrl = `https://api.vk.com/method/wall.get?owner_id=${OWNER_ID}&count=25&v=5.131&access_token=${VK_TOKEN}`;
                          const response = await fetch(vkUrl);
                              const data = await response.json();

                                  if (!data.response) throw new Error(data.error?.error_msg || "Ошибка ВК");

                                      const formattedData = data.response.items.map(post => {
                                            const text = post.text || "";
                                                  let photoUrl = null;
                                                        if (post.attachments) {
                                                                const photo = post.attachments.find(a => a.type === 'photo')?.photo;
                                                                        if (photo) photoUrl = photo.sizes.sort((a, b) => b.width - a.width)[0]?.url;
                                                                              }
                                                                                    const isFound = text.toUpperCase().includes('НАЙДЕН') || text.toUpperCase().includes('ЖИВ');
                                                                                          
                                                                                                return {
                                                                                                        id: post.id,
                                                                                                                status: isFound ? 'found' : 'active',
                                                                                                                        name: text.split('\n')[0].substring(0, 60).trim() || "Сводка",
                                                                                                                                desc: text.substring(0, 500).replace(/\n/g, ' '),
                                                                                                                                        photo: photoUrl || null
                                                                                                                                              };
                                                                                                                                                  }).filter(i => i.name.length > 5);

                                                                                                                                                      res.status(200).json(formattedData);
                                                                                                                                                        } catch (error) {
                                                                                                                                                            res.status(500).json({ error: error.message });
                                                                                                                                                              }
}
