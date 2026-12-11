import { motion } from "framer-motion";
import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import styled from "styled-components";
import { mediaQueries, Flex } from "../styles/GlobalStyles";
import { MainText, MenuAndFootnote, SectionHeading, SmallerText } from "../styles/TextStyles";
import ColoredText from "./ColoredText";
import { Asterisk } from "./ListSection";
import { Box, Loader } from "./index";
import { pricing as defaultPricing } from "../pageData/data.infrastructure";

const SEND_TO_SHEETS_URL = process.env.NODE_ENV === "development"
  ? "/.netlify/functions/sendToSheets"
  : (process.env.GATSBY_SEND_TO_SHEETS_URL || "/.netlify/functions/sendToSheets");

const RequestForm = ({ pageData, grids, id, handleClick, selectedTariff, toggleGift, isGift, type, userType, margin, pricing = defaultPricing, withTask, successMessage }) => {
  const { title, asterisk } = pageData;
  const boxes = pageData.boxes.map((box) => box);
  const tariffs = pricing.tariffs.map(tariff => tariff);
  const getTariffPrice = (tariffName) => {
      const tariff = tariffs.find(t => t.name === tariffName);
      if (!tariff) return "Получить бесплатно";
      if (tariff.price === "по запросу" || tariff.price.startsWith("от ")) {
        return tariff.buyButtonText || "Отправить заявку";
      }
			if (tariff.price == '') return "Отправить заявку";
      return `Начать за ${tariff.price}`;
  };
  const price = getTariffPrice(selectedTariff);

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  let userName = watch("name");
  let email = watch("email");
  let telegram = watch("telegram") || "—";
  let tariff = watch("tariff") || selectedTariff;
  let task = watch("task");
  let gift = isGift;

  // Extract hash and update state
  const onSubmit = async () => {
    setIsLoading(true);

    try {
      // Send data to Google Sheets API
      await fetch(SEND_TO_SHEETS_URL, {
        method: 'POST',
        body: JSON.stringify({
          Name: userName,
          Email: email,
          Telegram: telegram || '—',
          Date: Date(),
          Tariff: selectedTariff,
          Task: task || '—',
          Gift: '—',
          License: false, 
        }),
      });
      // Send data to UniSender
      const UNISENDER_KEY = '6ij7fqkbfr5y7uk6tpyouztzztr3ggzejstss1eo';
      const uniSenderResponse = await fetch('https://api.unisender.com/ru/api/subscribe?format=json&api_key=' + encodeURIComponent(UNISENDER_KEY) + '&list_ids=1&fields[email]=' + encodeURIComponent(email) + '&fields[Name]=' + encodeURIComponent(userName) + '&fields[Type]=' + encodeURIComponent(selectedTariff) + '&fields[isGift]=' + encodeURIComponent(gift) + '&fields[telegram]=' + encodeURIComponent(telegram) + '&double_optin=3&overwrite=1', {
        method: 'POST',
      });

      const uniSenderData = await uniSenderResponse.json();
      if (uniSenderData.error) {
        console.error('Error sending data to UniSender:', uniSenderData.error);
      } else {
        console.log('Data sent successfully to UniSender!');
      }
    } catch (error) {
      console.error('Error sending data:', error);
    } finally {
      setIsLoading(false);
    }

    // self-paced
    Boolean(selectedTariff === 'self-paced' && !isGift && window.open(
       "https://konspekt.zenclass.ru/public/t/cdd3c94c-f791-4b5c-b5f0-b754e9d3d998",
       "_self"),

    // practice tariff
    Boolean(selectedTariff === "practice" && !isGift) && window.open(
        "https://konspekt.zenclass.ru/public/t/322cd1fe-cbc2-43f0-91b2-6551b987b79c",
        "_self"),

    // expert tariff
    Boolean(selectedTariff === "personal" && !isGift && window.open(
        "https://konspekt.zenclass.ru/public/t/ea6b7376-2949-467f-a674-3bbcc0412104",
        "_self"),

    Boolean(selectedTariff === 'free-course') && window.open(
      "https://konspekt.zenclass.ru/public/t/79b6d42c-18dd-46c5-b708-bb5cf68b8505"),
      //"https://konspekt.zenclass.ru/public/product/832e13c7-8b0d-4e5f-8220-81d2f0094d95/tariffs"),

      // console.log("tariff", selectedTariff, isGift),
    setIsSubmitted(true)));
  };

  return (
    <Wrapper id={id}>
      <SectionHeading
        initial={{
          opacity: 0,
          y: 20,
        }}
        whileInView={{
          opacity: 1,
          y: 0,
        }}
        exit={{
          opacity: 0,
          y: 20,
        }}
        transition={{
          ease: [0.165, 0.84, 0.44, 1],
          duration: 1,
          delay: 0.1,
        }}
        viewport={{ once: true }}
        margin={margin}
      >
        {title}
      </SectionHeading>

      <CTA onSubmit={handleSubmit(onSubmit)}>
        {Boolean(isSubmitted && successMessage) ? (
          <div>
            <Box height='auto'>
              <ColoredText component={SmallerText} data={{ mainText: successMessage }} />
            </Box>
          </div>
        ) : Boolean(type === 'free' && isSubmitted) ? (
          <div>
            <Box height='auto'>
              <ColoredText data={boxes[1]} />
            </Box>
          </div>
        ) : (
          <FormWrapper>
            <BoxWrapper>
              {Boolean(type !== 'register' || selectedTariff) && <Box fontSize="40px" grid={grids[0]}>
                {/* Boolean(selectedTariff) ? <ColoredText data={selectedTariff === 'passive' ? boxes[0] : boxes[2]}></ColoredText> : <ColoredText data
             ={boxes[0]}></ColoredText>*/}
                <ColoredText component={SmallerText} data={isSubmitted ? boxes[2] : boxes[0]} />
              </Box>}
              <Box fontSize="20px">
                <FlexVertical>
                  {/* <Flex>
                  {Boolean(type !== 'free') && <InputSelect
                    name="Подарок"
                    {...register("gift", {
                      required: true,
                    })}
                    onChange={(e) => toggleGift(e.target.value)}
                  >
                    <option value="—" selected={!isGift ? true : false}>Себе</option>
                    <option value="gift" selected={isGift? true : false}>
                      В подарок
                    </option>
                  </InputSelect>}*/}

                  {Boolean(type !== 'free' && !tariff) &&
                  <InputSelect
                    name="Тариф"
                    {...register("tariff", {
                      required: true,
                    })}
                    value={selectedTariff || ""}
                    onChange={(e) => handleClick(e.target.value)}
                  >
                    <option value="" disabled>
                      Тариф
                    </option>
                    {tariffs.map((tariffOption) => (
                      <option key={tariffOption.name} value={tariffOption.name}>
                        {tariffOption.title}
                      </option>
                    ))}
                  </InputSelect>}

                  {Boolean(type !== 'register') && (
                    <InputItem>
                      <Input
                        type="text"req
                        placeholder={isGift ? "Ваше имя" : "Имя" }
                        {...register("name", {
                          required: true,
                          maxLength: 20,
                          pattern: /^[а-яА-ЯЁё]+/g,
                        })}
                      />
                      {errors.name&& <p>Введите имя кириллицей</p>}
                    </InputItem>
                  )}
                  {/* {Boolean(type !== 'free' && !isGift) && <InputItem>  */}
                  {/*   <Input */}
                  {/*     type="text" */}
                  {/*     placeholder="Telegram — @ник" */}
                  {/*     {...register("telegram", { */}
                  {/*       required: true, */}
                  {/*       maxLength: 20, */}
                  {/*       pattern: /^@[ea-zA-Z]+/g, */}
                  {/*     })} */}
                  {/*   /> */}
                  {/*   {errors.telegram && <p>Введите ник в Telegram c @ в начале)</p>} */}
                  {/* </InputItem>} */}
                  <InputItem>
                    <Input
                      type="email"
                      placeholder={isGift ? "Ваша почта" : "Почта"}
                      {...register("email", {
                        required: true,
                        pattern:
                          /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
                      })}
                    />
                    {errors.email && <p>Введите адрес почты</p>}
                  </InputItem>

                  {Boolean(withTask) && (
                    <InputItem>
                      <Input
                        as="textarea"
                        rows={3}
                        placeholder="Опишите задачу"
                        {...register("task", {
                          required: true,
                          maxLength: 300,
                        })}
                      />
                      {errors.task && <p>Коротко опишите задачу</p>}
                    </InputItem>
                  )}


                  {/* {(Boolean(selectedTariff === "active") || Boolean(tariff === "active")) && (
                  <InputItem>
                    <InputSelect
                      name="Поток"
                      {...register("stream", {
                        required: true,
                      })}
                    >
                      <option value="" disabled selected>
                        Поток
                      </option>
                      <option value="day">Дневной — 15:00-16:30 (МСК)</option>
                      <option value="evening">
                        Вечерний — 19:30-21:00 (МСК)
                      </option>
                    </InputSelect>
                  </InputItem>
                )} */}
                  <InputItem style={{ border: "none"}}>
                    <FlexContainer>
                      <Checkbox
                        type="checkbox"
                        {...register("policy", {
                          required: true,
                        })}
                      />
                      <StyledLink
                        href="/privacy"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ColoredText
                          component={MenuAndFootnote}
                          data={{
                            mainText: "Принимаю политику конфиденциальности",
                            spanText: ["политику конфиденциальности"],
                          }}
                        />
                      </StyledLink>
                    </FlexContainer>
                    {errors.policy && (
                      <p>
                        <strong>↑</strong> Поставьте галочку (лучше предварительно
                        прочитав)
                      </p>
                    )}
                  </InputItem>
                </FlexVertical>
              </Box>
            </BoxWrapper>
            <ButtonWrapper>
              <Button
                initial={{
                  opacity: 0,
                  y: 20,
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                exit={{
                  opacity: 0,
                  y: 20,
                }}
                transition={{
                  ease: [0.165, 0.84, 0.44, 1],
                  duration: 1,
                  delay: 0.25,
                }}
                viewport={{ once: true }}
                type="submit"
                height="100%"
              >
                {Boolean(isLoading) ? <Loader /> :  price}
              </Button>
            </ButtonWrapper>
          </FormWrapper>)}
      </CTA>
          {Boolean(selectedTariff === 'practice' || selectedTariff === 'personal') && <Asterisk
    initial={{
      opacity: 0,
      y: 20,
    }}
    whileInView={{
      opacity: 1,
      y: 0,
    }}
    exit={{
      opacity: 0,
      y: 20,
    }}
    transition={{
      ease: [0.165, 0.84, 0.44, 1],
      duration: 1,
      delay: 0.4,
    }}
    viewport={{ once: true }}
  >{asterisk}</Asterisk>}
    </Wrapper>
  );
};

export default RequestForm;

const Wrapper = styled.section`
margin: 60px;
`;

const Input = styled.input`
padding: 12.5px;
border-radius: 15px;
border: none;
/* width: 100%; */
font-size: 24px;
font-family: Coolvetica;

@media (max-width: ${mediaQueries.phone}) {
  font-size: 20px;
}
`;

const InputSelect = styled.select`
padding: 12.5px;
border-radius: 15px;
border: 1px solid var(--text);
width: 100%;
font-size: 24px;
font-family: Coolvetica;
color: grey;

@media (max-width: ${mediaQueries.phone}) {
  font-size: 20px;
}
`;

const CTA = styled.form`
display: flex;
gap: 20px;
`;

const FlexVertical = styled.div`
display: flex;
flex-direction: column;
gap: 10px;
width: 100%;
`;

const BoxWrapper = styled.div`
width: 100%;
max-width: 35.8vw; 
display: flex;
flex-direction: column;
gap: 10px;

@media (max-width: ${mediaQueries.phone}) {
  width: 100%;
  max-width: 100%; 
}
`;

const ButtonWrapper = styled.div`
width: 100%;
height: 100%;

@media (max-width: ${mediaQueries.phone}) {
  width: auto;
}
`;

export const Button = styled(motion.button)`
display: flex;
justify-content: center;
align-items: center;
width: 100%;
/* max-width: var(--right-column-width); */
height: ${({ height }) => height || "80px"};
font-size: 48px;
font-family: Coolvetica;
color: var(--text) !important;
background-color: var(--accent);
border-radius: 15px;
border: 3px solid var(--accent);
transition: var(--transition);

&:hover {
  background-color: var(--accent);
  color: var(--text) !important;
  box-shadow: 0px 0px 40px rgba(235, 235, 235, 0.5);
  cursor: pointer;
}

@media (max-width: ${mediaQueries.phone}) {
  font-size: 32px;
  padding: 16px;
  color: var(--text);
}
`;

const FormWrapper = styled.div`
gap: 20px;
width: 100%;
display: flex;

@media (max-width: ${mediaQueries.phone}) and (max-height: 1600px) {
  flex-direction: column;
}
`;

const Checkbox = styled.input`
height: 32px;
width: 32px;
border: 3px solid var(--text);

@media (max-width: ${mediaQueries.phone}) {
  width: 48px;
  height: 48px;
}
`;

export const StyledLink = styled.a`
display: flex;
align-self: start;
color: var(--accent);
`;

const InputItem = styled.div`
display: flex;
flex-direction: column;
border: 1px solid var(--text);
border-radius: 15px;
// background-color: var(--main);
gap: 10px;
`;

export const FlexContainer = styled.div`
display: flex;
gap: 20px;
`;
