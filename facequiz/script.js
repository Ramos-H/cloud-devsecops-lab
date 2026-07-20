/// @ts-check
{
    // Get the elements
    let questionText = document.querySelector('.questionText')
    let questionImage = document.querySelector('.questionImage')
    let questionCounter = document.querySelector('.questionCounter')
    let responseBox = document.querySelector('.responseBox')
    let responseMessage = document.querySelector('.responseMessage')
    let nextButton = document.querySelector('.nextButton')
    let mainScreen = document.querySelector('.mainScreen')
    let resultScreen = document.querySelector('.resultScreen')
    let resultMessage = document.querySelector('.resultMessage')
    let finalScore = document.querySelector('.finalScore')
    let replayButton = document.querySelector('.replayButton')
    let choicesButtons = document.querySelectorAll('.choiceArea div')

    let gameState = {
        questionIndex: 0,
        questionGenerateCount: 10,
        questions: [],
        score: 0,
        enableChoices: true,
        screenToRender: 'main',
        selectedChoiceIndex: -1
    }

    // @ts-ignore
    function getRandomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    // @ts-ignore
    function createQuestions(people, questionCount) {
        let result = []
        // @ts-ignore
        let correctPersonPool = []

        for (let questionIdx = 0; questionIdx < questionCount; questionIdx++) {
            if (correctPersonPool.length < 1) {
                correctPersonPool = [...people]
            }

            let currQuestion = {
                text: "Who is this person?",
                img: "",
                choices: []
            }

            // choose correct person
            // @ts-ignore
            let correctPerson = correctPersonPool[getRandomInt(0, correctPersonPool.length - 1)]
            // @ts-ignore
            correctPersonPool = correctPersonPool.filter(person => person.name !== correctPerson.name || person.position !== correctPerson.position)

            // choose choice index
            let correctChoiceIndex = getRandomInt(0, 3)
            // choose incorrect people
            // @ts-ignore
            let incorrectPersonPool = []
            for (let choiceIdx = 0; choiceIdx < 4; choiceIdx++) {
                if (incorrectPersonPool.length < 1) {
                    incorrectPersonPool = [...people].filter(person => person.name !== correctPerson.name || person.position !== correctPerson.position)
                }

                if (choiceIdx == correctChoiceIndex) {
                    currQuestion.img = correctPerson.img

                    // @ts-ignore
                    currQuestion.choices.push({ name: correctPerson.name, position: correctPerson.position, isCorrect: true })
                }
                else {
                    // pull random person from pool
                    // @ts-ignore
                    let randomPerson = incorrectPersonPool[getRandomInt(0, incorrectPersonPool.length - 1)]
                    // @ts-ignore
                    incorrectPersonPool = incorrectPersonPool.filter(person => person.name !== randomPerson.name || person.position !== randomPerson.position)

                    // @ts-ignore
                    currQuestion.choices.push({ name: randomPerson.name, position: randomPerson.position, isCorrect: false })
                }
            }

            result.push(currQuestion)
        }

        return result
    }

    function hasSelectedAValidChoice() {
        return gameState.selectedChoiceIndex > -1 && gameState.selectedChoiceIndex < 4
    }


    // @ts-ignore
    function render() {
        mainScreen?.classList.remove('vanished')
        resultScreen?.classList.remove('vanished')

        if (gameState.screenToRender === 'main') {
            resultScreen?.classList.add('vanished')
            responseBox?.classList.add('hidden')

            // Question area stuff
            // @ts-ignore
            let currentQuestion = gameState.questions[gameState.questionIndex]
            // @ts-ignore
            questionText.textContent = currentQuestion.text
            // @ts-ignore
            questionImage.src = currentQuestion.img
            // @ts-ignore
            questionCounter.textContent = `${gameState.questionIndex + 1} of ${gameState.questions.length}`

            // Choices stuff
            for (let currentChoiceIndex = 0; currentChoiceIndex < choicesButtons.length; currentChoiceIndex++) {
                const choiceButton = choicesButtons[currentChoiceIndex];
                choiceButton.classList.remove('correct')
                choiceButton.classList.remove('incorrect')
                let choiceButtonText = choiceButton.querySelector(".choiceText")
                let choiceButtonSubtext = choiceButton.querySelector(".choiceSubtext")
                // @ts-ignore
                const currentChoiceData = currentQuestion.choices[currentChoiceIndex]
                // @ts-ignore
                choiceButtonText.textContent = currentChoiceData.name
                // @ts-ignore
                choiceButtonSubtext.textContent = currentChoiceData.position

                if (!hasSelectedAValidChoice())
                    continue

                responseBox?.classList.remove('hidden')

                if (currentChoiceData.isCorrect) {
                    choiceButton.classList.add('correct')
                    // @ts-ignore
                    responseMessage.textContent = 'Correct!'
                }

                if (currentChoiceIndex === gameState.selectedChoiceIndex && !currentChoiceData.isCorrect) {
                    choiceButton.classList.add('incorrect')
                    // @ts-ignore
                    responseMessage.textContent = 'Incorrect :('
                }
            }
        }
        else if (gameState.screenToRender === 'result') {
            mainScreen?.classList.add('vanished')
            // @ts-ignore
            finalScore.textContent = `You got ${gameState.score} out of ${gameState.questions.length}`
        }
    }

    // @ts-ignore
    function startGame(people, questionCount) {
        // @ts-ignore
        gameState.questions = createQuestions(people, questionCount)
        gameState.score = 0
        gameState.questionIndex = 0
        gameState.selectedChoiceIndex = -1
        gameState.screenToRender = 'main'

        render()
    }


    // @ts-ignore
    function onChoiceClick(index) {
        if (hasSelectedAValidChoice())
            return

        gameState.selectedChoiceIndex = index

        // @ts-ignore
        if (gameState.questions[gameState.questionIndex].choices[index].isCorrect) {
            gameState.score++;
        }

        render()
    }

    function onNextButtonClick() {
        const currentlyAtLastQuestion = gameState.questionIndex == gameState.questions.length - 1
        if (currentlyAtLastQuestion) {
            gameState.screenToRender = "result"
        }
        else {
            gameState.questionIndex++;
        }

        gameState.selectedChoiceIndex = -1
        render()
    }

    // Attach event handlers
    for (let index = 0; index < choicesButtons.length; index++) {
        const choice = choicesButtons[index];
        choice.addEventListener('click', () => onChoiceClick(index))
    }

    nextButton?.addEventListener('click', () => onNextButtonClick())

    replayButton?.addEventListener('click', () => startGame(people, gameState.questionGenerateCount))

    gameState.questionGenerateCount = people.length

    startGame(people, gameState.questionGenerateCount)
}
