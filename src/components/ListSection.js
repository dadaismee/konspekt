import React from 'react';
import styled from 'styled-components';
import { Box, ColoredText } from '../components/index';
import { mediaQueries } from '../styles/GlobalStyles';
import { Features, SectionHeading, BoldSmallerText } from '../styles/TextStyles';

const PageSection = ({ pageData, id }) => {
  const { title, asterisk, columns, note } = pageData;
  const data = (pageData.boxes || []).map((box) => ({ ...box }));

  return (
    <Wrapper id={id}>
      <SectionHeading
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ ease: [0.165, 0.84, 0.44, 1], duration: 1, delay: 0.1 }}
        viewport={{ once: true }}>
        {title}
      </SectionHeading>
      {columns ? (
        <ColumnsWrap>
          <Columns>
            {columns.map((col) => (
              <Box type='list' fontSize='24px' key={col.title}>
                <ColumnTitle>{col.title}</ColumnTitle>
                {col.boxes.map((box, index) => (
                  <ListItem key={box.mainText}>
                    <Circle>{index + 1}</Circle>
                    <ColoredText component={BoldSmallerText} data={box} />
                  </ListItem>
                ))}
              </Box>
            ))}
          </Columns>
          {note && <Note>{note}</Note>}
        </ColumnsWrap>
      ) : (
        <div style={{ width: "var(--right-column-width)" }}>
          <Box type='list' fontSize='24px'>
            {data.map((box, index) => (
              <ListItem key={box.mainText}>
                <Circle>{index + 1}</Circle>
                <ColoredText component={BoldSmallerText} data={box} />
              </ListItem>
            ))}
          </Box>
        </div>
      )}

      {Boolean(asterisk) && <Asterisk
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ ease: [0.165, 0.84, 0.44, 1], duration: 1, delay: 0.4 }}
        viewport={{ once: true }}>
        {asterisk}</Asterisk>}
    </Wrapper>
  );
};

export default PageSection;

const Wrapper = styled.section`
  padding: 0px 60px;

  @media (max-width: ${mediaQueries.phone}) {
    padding: 0px;
  }
`;

export const Asterisk = styled(Features)`
  margin-top: 10px;
  width: 100%;
  color: var(--text);
`;

export const ListItem = styled.ol`
  display: flex;
  gap: 20px;
  align-items: start;
  align-self: flex-start;
  margin-bottom: 20px;
  width: 100%;

  @media (max-width: ${mediaQueries.phone}) {
    align-items: center;
    gap: 20px;
  }
`;

export const Circle = styled.li`
  display: flex;
  justify-content: center;
  align-items: center;
  min-width: 64px;
  max-width: 64px;
  height: 64px;
  border-radius: 100%;
  background-color: var(--accent);
  font-size: 40px;

  @media (max-width: ${mediaQueries.phone}) {
    display: none;
    min-width: 40px;
    max-width: 40px;
    height: 40px;
    font-size: 20px;
  }
`;

const ColumnsWrap = styled.div`
  width: 100%;
`;

const Columns = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--flex-gap);
  align-items: stretch;

  @media (max-width: ${mediaQueries.phone}) {
    grid-template-columns: 1fr;
    gap: 20px;
  }
`;

const ColumnTitle = styled.div`
  font-family: 'Coolvetica';
  font-size: 48px;
  line-height: 105%;
  color: var(--text);
  margin-bottom: 10px;

  @media (max-width: ${mediaQueries.phone}) {
    font-size: 24px;
  }
`;

const Note = styled.div`
  margin-top: 24px;
  font-family: 'Coolvetica Lite';
  font-size: 20px;
  line-height: 115%;
  color: var(--text);
`;

export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--flex-gap);

  @media (max-width: ${mediaQueries.phone}) {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
`;
