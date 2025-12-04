import React from 'react'

const TEAM = [
  {
    name: 'Muratbaev Nurken',
    position: 'Frontend Developer',
    stack: 'React',
    desc: 'I create an intuitive interface that makes shopping convenient and enjoyable',
    photo: 'https://ui-avatars.com/api/?name=Nurken+Muratbaev'
  },
  {
    name: 'Zhumagaliev Daulet',
    position: 'Backend Developer',
    stack: 'Django',
    desc: 'I am developing a reliable backend system for secure and fast transactions',
    photo: 'https://ui-avatars.com/api/?name=Daulet+Zhumagaliev'
  },
  {
    name: 'Beksultan',
    position: 'Project Manager',
    stack: 'Trello',
    desc: 'I organize work processes and make sure that the project develops in the right direction',
    photo: 'https://ui-avatars.com/api/?name=Beksultan'
  },
  {
    name: 'Tuzelbek Bakdaulet',
    position: 'UI/UX Designer',
    stack: 'Figma',
    desc: 'I design the visual part, creating an attractive and functional design',
    photo: 'https://ui-avatars.com/api/?name=Bakdaulet+Tuzelbek'
  }
]

const AboutUs = () => (
  <div className="pt-32 pb-16 bg-white min-h-screen">
    <div className="container mx-auto px-4 max-w-4xl">
      <h1 className="text-4xl font-extrabold mb-8 text-center">About Us</h1>
      <div className="mb-16 bg-gray-50 p-8 rounded-lg">
        <h2 className="text-2xl font-bold mb-4">About</h2>
        <p className="text-gray-700 text-lg mb-2">
          We are a specialized sneaker store for all kinds of sports and an active lifestyle. Our range includes professional models for basketball, running, gym, as well as stylish casual options from the world's leading brand Nike.
        </p>
        <p className="text-gray-700 text-lg mb-2">
          This is our first project, created with a great love for sports and the desire to provide our customers with high-quality shoes. We carefully select each model to offer you the best combination of comfort, technology and style.
        </p>
        <p className="text-gray-700 text-lg">
          We deliver sneakers to all cities of Kazakhstan from Almaty to Nur-Sultan, providing fast and reliable delivery. Our mission is to help everyone find their perfect pair of sneakers to achieve athletic goals and everyday comfort.
        </p>
      </div>
      <div className="bg-gray-50 p-8 rounded-lg">
        <h2 className="text-2xl font-bold mb-8 text-center">Team</h2>
        <div className="grid gap-8 grid-cols-1 md:grid-cols-2">
          {TEAM.map((member) => (
            <div key={member.name} className="flex gap-6 items-center bg-white rounded-lg shadow-sm p-6">
              <div className="flex-shrink-0">
                <img src={member.photo} alt={member.name} className="w-24 h-24 rounded-full object-cover border-2 border-gray-200" />
              </div>
              <div>
                <h3 className="text-xl font-bold">{member.name}</h3>
                <div className="text-gray-500 mb-1">{member.position}</div>
                <div className="text-gray-600 text-sm mb-2">{member.stack}</div>
                <div className="text-gray-700 italic">"{member.desc}"</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
)

export default AboutUs
